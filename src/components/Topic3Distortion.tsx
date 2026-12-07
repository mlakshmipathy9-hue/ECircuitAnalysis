import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  RotateCcw,
  SlidersHorizontal,
  Waves,
  XCircle,
} from 'lucide-react';
import { MathFormula, RichMathText, renderSvgNotation } from './MathFormula';

interface Topic3DistortionProps {
  onAskTutor: (prompt: string) => void;
}

/* ============================================================================
 * 01. DISTORTION TAXONOMY & REMEDIES DATA
 * ==========================================================================*/
interface DistortionFamily {
  category: 'Linear Distortion' | 'Nonlinear Distortion';
  rule: string;
  items: {
    name: string;
    cause: string;
    symptom: string;
    remedy: string;
  }[];
}

const DISTORTION_FAMILIES: DistortionFamily[] = [
  {
    category: 'Linear Distortion',
    rule: 'Occurs even at tiny signals · Creates NO new frequencies (only alters amplitudes or phases of existing ones)',
    items: [
      {
        name: 'Amplitude (Frequency) Distortion',
        cause:
          'Voltage gain `|Av(f)|` is not constant across the signal bandwidth due to coupling (`CC`), bypass (`CE`), and junction (`Cπ, Cµ`) capacitances.',
        symptom:
          'Bass loss below `fL`, treble roll-off above `fH`, and rounded corners on square/pulse waves.',
        remedy:
          'Widen passband (`fL` lower, `fH` higher), use Cascode stages to suppress Miller capacitance, and apply negative feedback.',
      },
      {
        name: 'Phase (Delay) Distortion',
        cause:
          'Reactive elements introduce a phase shift φ(f) that is not directly proportional to frequency, delaying harmonics unequally.',
        symptom:
          'Complex waveforms tilt and skew even when every harmonic has the exact right amplitude (critical in video & digital pulses).',
        remedy:
          'Operate well inside the flat midband far from `fL` and `fH`, or add phase-equalizer networks.',
      },
    ],
  },
  {
    category: 'Nonlinear Distortion',
    rule: 'Occurs at large signals or poor biasing · CREATES brand-new unwanted frequencies absent from the input',
    items: [
      {
        name: 'Harmonic Distortion (HD / THD)',
        cause:
          'Curved BJT exponential (`iC ∝ exp(vBE/VT)`) or MOSFET square-law transfer curve, or hard clipping against Cutoff / Saturation rails.',
        symptom:
          'Generates integer multiples (`2f1, 3f1, 4f1, ...`). Asymmetry creates even harmonics (`D2, D4`); symmetric clipping creates odd harmonics (`D3, D5`).',
        remedy:
          'Center Q-point (`VCEQ ≈ VCC/2`), limit input swing, use push-pull stages (cancels even harmonics), and apply negative feedback.',
      },
      {
        name: 'Intermodulation Distortion (IMD)',
        cause:
          'Two or more frequencies (`f1, f2`) pass simultaneously through a nonlinear transfer curve and cross-multiply.',
        symptom:
          'Creates sum/difference spurs (`f1 ± f2`, `2f1 − f2`, `2f2 − f1`). 3rd-order products fall right inside the passband and cannot be filtered out.',
        remedy:
          'Maintain high linearity (high IP3), reduce overdrive, and apply negative feedback.',
      },
      {
        name: 'Crossover Distortion',
        cause:
          'In Class B push-pull stages, neither NPN nor PNP conducts while `|vi| < 0.7 V` (`VBE` turn-on dead zone).',
        symptom:
          'Flat pinched steps at every zero crossing of the output sine wave, creating harsh high-order odd harmonics at low volume.',
        remedy:
          'Bias into **Class AB** with diode/VBE-multiplier biasing so a small quiescent current bridges the `0.7 V` dead band.',
      },
    ],
  },
];

/* ============================================================================
 * 02. INTERACTIVE NONLINEAR DISTORTION LAB PRESETS
 * ==========================================================================*/
interface LabPreset {
  id: string;
  label: string;
  drivePct: number;
  biasOffsetPct: number;
  curvaturePct: number;
  deadZonePct: number;
  summary: string;
}

const LAB_PRESETS: LabPreset[] = [
  {
    id: 'clean',
    label: '1. Clean Class A',
    drivePct: 60,
    biasOffsetPct: 0,
    curvaturePct: 2,
    deadZonePct: 0,
    summary:
      'Baseline linear amplification: Q-point centered between Cutoff and Saturation with small signal swing—pure sine wave, single fundamental bar at f1, and THD < 1%.',
  },
  {
    id: 'asym-clip',
    label: '2. Off-Center Q-Point (D2)',
    drivePct: 95,
    biasOffsetPct: 32,
    curvaturePct: 4,
    deadZonePct: 0,
    summary:
      'Asymmetric clipping: shifting the Q-point toward one rail flattens one peak more than the other, causing the blue 2nd-harmonic bar (D2) to surge—measured directly via the 3-Point Oscilloscope formula.',
  },
  {
    id: 'sym-clip',
    label: '3. Symmetric Clipping (D3, D5)',
    drivePct: 145,
    biasOffsetPct: 0,
    curvaturePct: 2,
    deadZonePct: 0,
    summary:
      'Overdriven centered Q-point clips both positive and negative peaks equally—even harmonics cancel while red odd-harmonic bars (D3, D5) dominate the spectrum.',
  },
  {
    id: 'crossover',
    label: '4. Class B Crossover',
    drivePct: 75,
    biasOffsetPct: 0,
    curvaturePct: 0,
    deadZonePct: 24,
    summary:
      'Flat 0.7 V dead-zone around every zero crossing pinches the sine wave symmetrically, injecting harsh odd harmonics (D3, D5)—eliminated by adding slight Class AB standby bias.',
  },
  {
    id: 'soft-exp',
    label: '5. BJT Curve Nonlinearity',
    drivePct: 78,
    biasOffsetPct: 0,
    curvaturePct: 26,
    deadZonePct: 0,
    summary:
      'Even before hard rail clipping, large input swings ride the exponential BJT IC–VBE curve: positive peaks stretch while negative troughs compress, generating dominant even 2nd harmonic (D2).',
  },
];

/* ============================================================================
 * 03. LINEAR DISTORTION MODES (AMPLITUDE vs PHASE)
 * ==========================================================================*/
type LinearDemoMode = 'ideal' | 'amplitude' | 'phase';

/* ============================================================================
 * 04. TOPIC 1.3 CONCEPT CHECK QUESTIONS
 * ==========================================================================*/
interface MiniQuestion {
  id: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctId: string;
  explanation: string;
}

const TOPIC3_QUESTIONS: MiniQuestion[] = [
  {
    id: 't13-q1',
    prompt:
      'An amplifier output contains a fundamental component plus `D2 = 6%` (2nd harmonic) and `D3 = 8%` (3rd harmonic), with higher harmonics negligible. What is its Total Harmonic Distortion (THD)?',
    options: [
      { id: 'a', text: '`7%`' },
      { id: 'b', text: '`10%`' },
      { id: 'c', text: '`14%`' },
      { id: 'd', text: '`48%`' },
    ],
    correctId: 'b',
    explanation:
      'Harmonic components add in root-sum-square (not linearly): `THD = √(D2^2 + D3^2) = √(6^2 + 8^2) = √(36 + 64) = √100 = 10%`.',
  },
  {
    id: 't13-q2',
    prompt:
      'Which key test immediately distinguishes **linear distortion** (amplitude or phase) from **nonlinear distortion** (harmonic or intermodulation)?',
    options: [
      {
        id: 'a',
        text: 'Linear distortion only happens in MOSFETs, whereas nonlinear distortion only happens in BJTs.',
      },
      {
        id: 'b',
        text: 'Linear distortion creates NO new frequencies, whereas nonlinear distortion generates brand-new frequency components not present in the input.',
      },
      {
        id: 'c',
        text: 'Linear distortion only occurs at huge input voltages, whereas nonlinear distortion occurs only at tiny signals.',
      },
      {
        id: 'd',
        text: 'Linear distortion cannot change the shape of a square wave.',
      },
    ],
    correctId: 'b',
    explanation:
      'A linear system can only scale amplitudes or shift phases of frequencies already present in the input—it can **never** create new frequencies. Only **nonlinear** elements generate harmonics (`2f1, 3f1`) and intermodulation spurs (`f1 ± f2`).',
  },
  {
    id: 't13-q3',
    prompt:
      'When a pure sine wave enters a symmetrically clipped amplifier (both top and bottom peaks clipped equally), which harmonics dominate the output spectrum?',
    options: [
      { id: 'a', text: 'Only even harmonics (`D2, D4`)' },
      { id: 'b', text: 'Predominantly odd harmonics (`D3, D5`), while even harmonics cancel out' },
      { id: 'c', text: 'Only DC offset (`0 Hz`) with zero AC harmonics' },
      { id: 'd', text: 'Sub-harmonics (`f1 / 2`) below the fundamental' },
    ],
    correctId: 'b',
    explanation:
      'Because symmetric clipping preserves odd-function half-wave symmetry (`v(-t) = -v(t)`), all **even harmonics (`D2, D4`) vanish** and **odd harmonics (`D3, D5, ...`)** dominate—the exact same symmetry reason balanced push-pull amplifiers cancel 2nd-harmonic distortion.',
  },
];

export const Topic3Distortion: React.FC<Topic3DistortionProps> = ({
  onAskTutor,
}) => {
  // Step 02 interactive nonlinear distortion lab state (starts at 1. Clean Class A)
  const [drivePct, setDrivePct] = useState<number>(60);
  const [biasOffsetPct, setBiasOffsetPct] = useState<number>(0);
  const [curvaturePct, setCurvaturePct] = useState<number>(2);
  const [deadZonePct, setDeadZonePct] = useState<number>(0);
  const [activePresetId, setActivePresetId] = useState<string>('clean');

  // Section 03 linear vs IMD visualizer state
  const [sec3Tab, setSec3Tab] = useState<'linear' | 'imd'>('linear');
  const [linearMode, setLinearMode] = useState<LinearDemoMode>('amplitude');

  // Section 04 mini concept check state
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const answeredCount = Object.keys(answers).length;
  const correctCount = TOPIC3_QUESTIONS.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctId ? 1 : 0),
    0
  );

  const applyPreset = (p: LabPreset) => {
    setActivePresetId(p.id);
    setDrivePct(p.drivePct);
    setBiasOffsetPct(p.biasOffsetPct);
    setCurvaturePct(p.curvaturePct);
    setDeadZonePct(p.deadZonePct);
  };

  // Compute live distorted waveform + real DFT harmonic spectrum (H1..H5)
  const sim = useMemo(() => {
    const N = 256; // 1 full cycle for exact DFT
    const drive = drivePct / 100; // 0.1..1.8
    const bias = biasOffsetPct / 100; // -0.45..+0.45
    const curv = curvaturePct / 100; // 0..0.35 (quadratic BJT curvature)
    const dead = deadZonePct / 100; // 0..0.35

    const evalOutput = (thetaRad: number): { ideal: number; actual: number } => {
      const s = Math.sin(thetaRad);
      const raw = drive * s;

      // Apply optional crossover dead-zone around 0 before bias/clipping
      let shaped = raw;
      if (dead > 0.001) {
        if (Math.abs(shaped) <= dead) {
          shaped = 0;
        } else {
          shaped = Math.sign(shaped) * (Math.abs(shaped) - dead) / Math.max(0.25, 1 - dead);
        }
      }

      // Apply quadratic soft BJT curvature: y = x + c * x^2
      shaped = shaped + curv * shaped * shaped;

      // Shift by Q-point bias offset and hard-clip to [-1, +1] supply rails
      const shifted = shaped + bias;
      const clipped = Math.max(-1, Math.min(1, shifted));
      // AC-coupled output centered around nominal bias (remove DC shift for clean comparison with ideal)
      return {
        ideal: Math.max(-1.15, Math.min(1.15, raw)),
        actual: clipped,
      };
    };

    // Sample 1 cycle for exact DFT harmonics k = 1..5
    const cycleSamples: number[] = [];
    for (let n = 0; n < N; n++) {
      const theta = (2 * Math.PI * n) / N;
      cycleSamples.push(evalOutput(theta).actual);
    }

    const harmonicMags: number[] = [];
    for (let k = 1; k <= 5; k++) {
      let re = 0;
      let im = 0;
      for (let n = 0; n < N; n++) {
        const angle = (2 * Math.PI * k * n) / N;
        re += cycleSamples[n] * Math.cos(angle);
        im -= cycleSamples[n] * Math.sin(angle);
      }
      const mag = (2 / N) * Math.sqrt(re * re + im * im);
      harmonicMags.push(mag);
    }

    const h1 = Math.max(1e-5, harmonicMags[0]);
    const relPct = harmonicMags.map((m) => (m / h1) * 100); // [100, D2%, D3%, D4%, D5%]
    const d2 = relPct[1];
    const d3 = relPct[2];
    const d4 = relPct[3];
    const d5 = relPct[4];
    const thdPct = Math.sqrt(d2 * d2 + d3 * d3 + d4 * d4 + d5 * d5);
    const thdRatio = thdPct / 100;
    const powerFactor = 1 + thdRatio * thdRatio;

    // Build 2-cycle SVG paths (x: 56..556, y center = 128, ±1 rail at y=44 & y=212)
    const x0 = 56;
    const w = 500;
    const cy = 128;
    const ampPx = 80;
    const plotPts = 240;

    const idealPath: string[] = [];
    const actualPath: string[] = [];
    let isClippingTop = false;
    let isClippingBottom = false;

    for (let i = 0; i <= plotPts; i++) {
      const frac = i / plotPts;
      const theta = frac * 4 * Math.PI; // 2 cycles
      const x = x0 + frac * w;
      const { ideal, actual } = evalOutput(theta);
      if (actual >= 0.995) isClippingTop = true;
      if (actual <= -0.995) isClippingBottom = true;

      const yIdeal = cy - Math.max(-1.05, Math.min(1.05, ideal + bias)) * ampPx;
      const yActual = cy - actual * ampPx;
      idealPath.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yIdeal.toFixed(1)}`);
      actualPath.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yActual.toFixed(1)}`);
    }

    let severity: { label: string; tone: 'emerald' | 'amber' | 'rose' } = {
      label: 'Hi-Fi Clean',
      tone: 'emerald',
    };
    if (thdPct >= 5) {
      severity = { label: 'Severe Distortion', tone: 'rose' };
    } else if (thdPct >= 1) {
      severity = { label: 'Audible Distortion', tone: 'amber' };
    }

    let diagnosis = 'Linear operation inside active rails.';
    if (deadZonePct >= 8) {
      diagnosis =
        'Crossover dead-zone pinches zero crossings symmetrically, creating strong odd harmonics (D3, D5).';
    } else if (isClippingTop && isClippingBottom) {
      diagnosis =
        'Both positive and negative peaks hit the supply rails (symmetric clipping) → strong odd harmonics (D3, D5).';
    } else if (isClippingTop || isClippingBottom) {
      diagnosis =
        'Off-center Q-point clips one side flat (asymmetric clipping) → large 2nd (D2) and 3rd (D3) harmonics.';
    } else if (d2 > 2.5) {
      diagnosis =
        'Smooth BJT exponential curvature stretches one half-cycle → dominant 2nd harmonic (D2).';
    }

    return {
      idealPath: idealPath.join(' '),
      actualPath: actualPath.join(' '),
      qLineY: cy - bias * ampPx,
      d2,
      d3,
      d4,
      d5,
      thdPct,
      powerFactor,
      severity,
      diagnosis,
    };
  }, [drivePct, biasOffsetPct, curvaturePct, deadZonePct]);

  // Compute Section 03 Linear Distortion (3-harmonic composite wave: f1 + 3f1 + 5f1)
  const linearWave = useMemo(() => {
    const x0 = 44;
    const w = 512;
    const cy = 96;
    const amp = 56;
    const pts = 240;

    const refPts: string[] = [];
    const outPts: string[] = [];

    for (let i = 0; i <= pts; i++) {
      const frac = i / pts;
      const t = frac * 4 * Math.PI; // 2 cycles
      const x = x0 + frac * w;

      // Ideal composite square-like wave (first 3 odd harmonics)
      const yRefVal =
        Math.sin(t) + (1 / 3) * Math.sin(3 * t) + (1 / 5) * Math.sin(5 * t);

      let yOutVal = yRefVal;
      if (linearMode === 'amplitude') {
        // High-frequency roll-off: 3f1 reduced to 40%, 5f1 reduced to 10%
        yOutVal =
          Math.sin(t) +
          (1 / 3) * 0.35 * Math.sin(3 * t) +
          (1 / 5) * 0.08 * Math.sin(5 * t);
      } else if (linearMode === 'phase') {
        // Identical amplitudes, but nonlinear phase shifts on 3f1 and 5f1
        yOutVal =
          Math.sin(t) +
          (1 / 3) * Math.sin(3 * t + 1.35) +
          (1 / 5) * Math.sin(5 * t + 2.4);
      }

      const norm = 0.82;
      refPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(cy - yRefVal * amp * norm).toFixed(1)}`);
      outPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${(cy - yOutVal * amp * norm).toFixed(1)}`);
    }

    return { refPath: refPts.join(' '), outPath: outPts.join(' ') };
  }, [linearMode]);

  const activePreset = LAB_PRESETS.find((p) => p.id === activePresetId);

  return (
    <div className="space-y-8">
      {/* ==================== PAGE HERO HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            1.3 Distortion in Amplifiers
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            Why amplified waveforms deviate from an exact scaled replica of the input—contrasting linear distortion (amplitude and phase) against nonlinear distortion (harmonic THD, intermodulation, and Class B crossover).
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Explain the difference between linear distortion (amplitude/phase) and nonlinear distortion (THD, IMD, crossover), and derive the 3-point oscilloscope formula for 2nd-harmonic distortion D2.'
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors whitespace-nowrap shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          Ask AI Tutor about Topic 1.3
        </button>
      </div>

      {/* ==================== 4-STEP LECTURE FLOW STRIP ==================== */}
      <nav
        aria-label="Topic 1.3 classroom flow"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
      >
        {[
          { id: 't13-step1', step: 'STEP 1', title: 'Core Intuition & Two Families' },
          { id: 't13-step2', step: 'STEP 2', title: 'Oscilloscope & Spectrum Lab' },
          { id: 't13-step3', step: 'STEP 3', title: 'Multi-Frequency & Two-Tone IMD' },
          { id: 't13-step4', step: 'STEP 4', title: 'Classroom Concept Check' },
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
       * STEP 01: CORE INTUITION & LINEAR vs NONLINEAR DISTORTION TAXONOMY
       * ==================================================================*/}
      <section id="t13-step1" className="space-y-5 scroll-mt-20">
        <div>
          <p className="text-xs font-mono font-semibold text-indigo-600 mb-1">
            STEP 01 · CORE INTUITION &amp; TWO FUNDAMENTAL FAMILIES
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            Ideal Amplification vs. Distortion: Linear vs. Nonlinear Families
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Start with the ideal goal: an amplifier should output an exact scaled replica of its input. Any change in waveform shape is <strong>distortion</strong>, diagnosed immediately by asking one question: <em>did the amplifier invent new frequencies?</em>
          </p>
        </div>

        {/* Ideal Amplification Definition + Visual Contrast (Ideal Replica vs. Distorted Output) */}
        <div className="bg-white rounded-xl border border-indigo-200 overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono font-semibold text-emerald-400">
                FIRST PRINCIPLE · DEFINITION OF IDEAL AMPLIFICATION &amp; DISTORTION
              </div>
              <h4 className="text-base font-bold text-white mt-0.5">
                What Makes Amplification Ideal — and What Is Distortion?
              </h4>
            </div>
            <div className="px-3.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-sm sm:text-base font-mono font-bold text-emerald-300">
              <MathFormula formula="vo(t) = Av · vi(t)" className="text-emerald-300" />
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-7 space-y-3">
                <p className="text-sm text-slate-700 leading-relaxed">
                  <strong>Ideal Amplification:</strong> An amplifier’s output waveform must be an{' '}
                  <strong>exact scaled copy</strong> of its input signal—satisfying{' '}
                  <MathFormula formula="vo(t) = Av · vi(t)" /> (with constant gain{' '}
                  <MathFormula formula="Av" /> and uniform time delay across all frequencies in the signal).
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  <strong>Definition of Distortion:</strong>{' '}
                  <span className="font-semibold text-rose-800">
                    Any unwanted change in the waveform shape between the input and the amplified output is called distortion.
                  </span>{' '}
                  Whenever any of the three ideal requirements breaks down—constant gain, uniform delay, or strict linearity—the output deviates from{' '}
                  <MathFormula formula="Av · vi(t)" />.
                </p>
              </div>

              {/* Clean Side-by-Side SVG: Ideal Replica vs. Distorted Output */}
              <div className="lg:col-span-5 rounded-xl bg-slate-50 border border-slate-200 p-3">
                <svg
                  viewBox="0 0 430 128"
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Visual comparison of an ideal scaled sine wave output versus a clipped distorted output waveform"
                >
                  {/* Left: Ideal Replica */}
                  <rect x="8" y="8" width="198" height="112" rx="8" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1.2" />
                  <text x="107" y="25" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700">
                    Ideal: {renderSvgNotation('vo(t) = Av · vi(t)', 10.5)}
                  </text>
                  <line x1="20" y1="68" x2="194" y2="68" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
                  {/* Small dashed input */}
                  <path d="M 24 68 Q 66 50 108 68 T 192 68" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
                  {/* Clean scaled output */}
                  <path d="M 24 68 Q 66 26 108 68 T 192 68" fill="none" stroke="#059669" strokeWidth="2.5" />
                  <text x="107" y="110" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="600">
                    Exact Scaled Shape (Zero Distortion)
                  </text>

                  {/* Right: Distorted Output */}
                  <rect x="224" y="8" width="198" height="112" rx="8" fill="#fff1f2" stroke="#fecdd3" strokeWidth="1.2" />
                  <text x="323" y="25" textAnchor="middle" fill="#9f1239" fontSize="10.5" fontWeight="700">
                    Distorted: Shape Changed
                  </text>
                  <line x1="236" y1="68" x2="410" y2="68" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
                  {/* Ideal dashed reference */}
                  <path d="M 240 68 Q 282 26 324 68 T 408 68" fill="none" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="4 3" />
                  {/* Clipped / warped output */}
                  <path
                    d="M 240 68 L 258 46 L 306 46 L 324 68 L 344 90 L 390 90 L 408 68"
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <text x="323" y="110" textAnchor="middle" fill="#be123c" fontSize="9.5" fontWeight="600">
                    Flattened / Warped (New Harmonics)
                  </text>
                </svg>
              </div>
            </div>

            {/* Two Branches Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2 border-t border-slate-200/80">
              <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-4 space-y-1.5">
                <div className="text-[11px] font-mono font-bold text-sky-800">
                  BRANCH A · LINEAR DISTORTION (NO NEW FREQUENCIES)
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Occurs when gain or phase varies across frequency because of coupling, bypass, and internal transistor capacitors (<MathFormula formula="CC, CE, Cπ, Cµ" />). Produces <strong>Amplitude Distortion</strong> and <strong>Phase / Delay Distortion</strong>.
                </p>
              </div>

              <div className="rounded-xl bg-rose-50/70 border border-rose-200 p-4 space-y-1.5">
                <div className="text-[11px] font-mono font-bold text-rose-800">
                  BRANCH B · NONLINEAR DISTORTION (GENERATES NEW FREQUENCIES)
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Occurs when the transistor operates on a curved or clipping region of its characteristic, inventing new frequencies via <strong>Harmonic Distortion (THD)</strong>, <strong>Intermodulation (IMD)</strong>, or <strong>Class B Crossover</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {DISTORTION_FAMILIES.map((fam) => {
            const isLinear = fam.category === 'Linear Distortion';
            return (
              <div
                key={fam.category}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col"
              >
                <div
                  className={`px-5 py-4 border-b border-slate-200 ${
                    isLinear ? 'bg-sky-50/70' : 'bg-rose-50/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-base font-bold text-slate-900">
                      {fam.category}
                    </h4>
                    <span
                      className={`text-[11px] font-mono font-semibold ${
                        isLinear ? 'text-sky-700' : 'text-rose-700'
                      }`}
                    >
                      {isLinear ? 'No New Frequencies' : 'Generates New Frequencies'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{fam.rule}</p>
                </div>

                <div className="divide-y divide-slate-100 p-5 space-y-4">
                  {fam.items.map((item, idx) => (
                    <div key={item.name} className={idx > 0 ? 'pt-4 space-y-1.5' : 'space-y-1.5'}>
                      <div className="text-sm font-bold text-slate-900">
                        {item.name}
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        <strong className="text-slate-900">Cause: </strong>
                        <RichMathText text={item.cause} inline />
                      </p>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        <strong className="text-slate-900">Effect: </strong>
                        <RichMathText text={item.symptom} inline />
                      </p>
                      <p className="text-xs text-emerald-900 bg-emerald-50/70 border border-emerald-200/70 rounded-lg px-3 py-1.5 leading-relaxed">
                        <strong>Engineering Remedy: </strong>
                        <RichMathText text={item.remedy} inline />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Governing THD & 3-Point Oscilloscope Formula Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-1.5">
            <div className="text-[11px] font-mono font-semibold text-indigo-700">
              TOTAL HARMONIC DISTORTION (THD)
            </div>
            <div className="text-sm font-semibold">
              <MathFormula formula="D = √(D2^2 + D3^2 + D4^2 + ···)" />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Where <MathFormula formula="Dn" /> = |<i className="italic font-serif">I</i><sub className="text-[0.72em] font-normal">n</sub> / <MathFormula formula="I1" />| is the ratio of the <em>n</em>-th harmonic amplitude to the fundamental.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-1.5">
            <div className="text-[11px] font-mono font-semibold text-indigo-700">
              3-POINT OSCILLOSCOPE METHOD (2ND HARM.)
            </div>
            <div className="text-sm font-semibold">
              <MathFormula formula="D2 = [(1/2)·(Imax + Imin) − ICQ] / (Imax − Imin)" />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Quick lab &amp; exam formula to measure 2nd-harmonic asymmetry directly from peak (<MathFormula formula="Imax" />), trough (<MathFormula formula="Imin" />), and <MathFormula formula="ICQ" />.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-1.5">
            <div className="text-[11px] font-mono font-semibold text-indigo-700">
              TOTAL DISTORTED OUTPUT POWER
            </div>
            <div className="text-sm font-semibold">
              <MathFormula formula="PT = P1 · (1 + D^2)" />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Even at a high 10% THD (<MathFormula formula="D = 0.1" />), harmonic power adds only 1% extra power (<MathFormula formula="1 + 0.01 = 1.01" />)—yet sounds severely distorted!
            </p>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: INTERACTIVE NONLINEAR & CLIPPING DISTORTION LAB
       * ==================================================================*/}
      <section id="t13-step2" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50/70 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-mono font-semibold text-rose-700 mb-1">
                STEP 02 · LIVE OSCILLOSCOPE &amp; SPECTRUM WALKTHROUGH
              </p>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Watch Waveforms Distort &amp; Harmonics Grow in Real Time
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Step sequentially through Scenarios 1 to 5—or drag Input Drive Swing, Q-Point Offset, BJT Curvature, and Class B Dead-Zone—to observe exact DFT harmonics (
                <MathFormula formula="D2" />–<MathFormula formula="D5" />), THD, and distorted power factor <MathFormula formula="1 + D^2" /> live.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const idx = LAB_PRESETS.findIndex((p) => p.id === activePresetId);
                const next = LAB_PRESETS[(idx + 1) % LAB_PRESETS.length];
                applyPreset(next);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
            >
              Next Demo Scenario →
            </button>
          </div>

          {/* Numbered 1→5 Guided Walkthrough Preset Buttons */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Distortion presets">
            {LAB_PRESETS.map((p) => {
              const isSelected = activePresetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {activePreset && (
            <div className="rounded-lg bg-white border border-indigo-200/80 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed">
              <strong className="text-indigo-800 mr-1.5">What to Observe:</strong>
              {activePreset.summary}
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* 4-Card Live Telemetry Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div
              className={`rounded-xl border p-3.5 ${
                sim.severity.tone === 'emerald'
                  ? 'bg-emerald-50/60 border-emerald-200'
                  : sim.severity.tone === 'amber'
                  ? 'bg-amber-50/60 border-amber-200'
                  : 'bg-rose-50/60 border-rose-200'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-600">
                <span>Total Harmonic Distortion</span>
                <span
                  className={`font-semibold ${
                    sim.severity.tone === 'emerald'
                      ? 'text-emerald-700'
                      : sim.severity.tone === 'amber'
                      ? 'text-amber-700'
                      : 'text-rose-700'
                  }`}
                >
                  {sim.severity.label}
                </span>
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {sim.thdPct.toFixed(1)}%
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                <MathFormula formula="D = √(D2^2 + D3^2 + ···)" />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="text-[11px] font-medium text-slate-500">
                2nd Harmonic (<MathFormula formula="D2" /> · Even)
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-indigo-700">
                {sim.d2.toFixed(1)}%
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Measures waveform asymmetry
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="text-[11px] font-medium text-slate-500">
                3rd Harmonic (<MathFormula formula="D3" /> · Odd)
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-rose-700">
                {sim.d3.toFixed(1)}%
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Symmetric clipping / crossover
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="text-[11px] font-medium text-slate-500">
                Power Factor (<MathFormula formula="1 + D^2" />)
              </div>
              <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {sim.powerFactor.toFixed(3)}×
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Ratio <MathFormula formula="PT / P1" />
              </div>
            </div>
          </div>

          {/* Dual Canvas: Time-Domain Oscilloscope (Left) + DFT Spectrum (Right) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            {/* Time-Domain Oscilloscope */}
            <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-indigo-600" />
                  TIME-DOMAIN OUTPUT WAVEFORM
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  Dashed = Ideal · Solid = Actual Output
                </span>
              </div>

              <svg
                viewBox="0 0 580 250"
                className="w-full h-auto"
                role="img"
                aria-label="Time-domain distorted output waveform compared against ideal linear sine wave"
              >
                {/* Upper & Lower Supply Rails (Saturation & Cutoff Limits) */}
                <line x1="56" y1="48" x2="556" y2="48" stroke="#dc2626" strokeWidth="1.4" strokeDasharray="5 4" />
                <text x="52" y="52" textAnchor="end" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  +Rail
                </text>
                <text x="556" y="42" textAnchor="end" fill="#b91c1c" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                  Upper Clipping Limit
                </text>

                <line x1="56" y1="208" x2="556" y2="208" stroke="#dc2626" strokeWidth="1.4" strokeDasharray="5 4" />
                <text x="52" y="212" textAnchor="end" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                  −Rail
                </text>
                <text x="556" y="222" textAnchor="end" fill="#b91c1c" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                  Lower Cutoff Limit
                </text>

                {/* Center reference axis */}
                <line x1="56" y1="128" x2="556" y2="128" stroke="#cbd5e1" strokeWidth="1.2" />
                <text x="52" y="132" textAnchor="end" fill="#64748b" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                  0 V
                </text>

                {/* Shifted Q-point line when offset != 0 */}
                {Math.abs(biasOffsetPct) > 2 && (
                  <g>
                    <line
                      x1="56"
                      y1={sim.qLineY}
                      x2="556"
                      y2={sim.qLineY}
                      stroke="#0284c7"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                    <text x="60" y={sim.qLineY - 4} fill="#0369a1" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                      Q-Point Bias ({biasOffsetPct > 0 ? '+' : ''}{biasOffsetPct}%)
                    </text>
                  </g>
                )}

                {/* Ideal Reference Sine Wave */}
                <path
                  d={sim.idealPath}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="1.8"
                  strokeDasharray="5 3"
                />

                {/* Actual Distorted Output Wave */}
                <path
                  d={sim.actualPath}
                  fill="none"
                  stroke={
                    sim.severity.tone === 'emerald'
                      ? '#4f46e5'
                      : sim.severity.tone === 'amber'
                      ? '#d97706'
                      : '#dc2626'
                  }
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
              </svg>

              <p className="text-xs text-slate-600 leading-relaxed">
                <strong className="text-slate-800">Live Diagnosis: </strong>
                {sim.diagnosis}
              </p>
            </div>

            {/* DFT Harmonic Spectrum Bar Chart */}
            <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-slate-800">
                  FREQUENCY SPECTRUM (HARMONICS)
                </span>
                <span className="text-[11px] font-mono text-indigo-700 font-semibold">
                  Relative to <MathFormula formula="f1" />
                </span>
              </div>

              <svg
                viewBox="0 0 380 250"
                className="w-full h-auto"
                role="img"
                aria-label="Harmonic frequency spectrum bar chart showing fundamental and harmonics D2 through D5"
              >
                {/* Horizontal gridlines */}
                {[0, 25, 50, 75, 100].map((pct) => {
                  const y = 210 - (pct / 100) * 165;
                  return (
                    <g key={pct}>
                      <line x1="46" y1={y} x2="358" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                      <text
                        x="40"
                        y={y + 3.5}
                        textAnchor="end"
                        fill="#64748b"
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {pct}%
                      </text>
                    </g>
                  );
                })}

                {/* Baseline */}
                <line x1="46" y1="210" x2="358" y2="210" stroke="#334155" strokeWidth="1.6" />

                {/* Bars for f1, 2f1, 3f1, 4f1, 5f1 */}
                {[
                  { label: 'f1', sub: 'Fund.', pct: 100, color: '#4f46e5' },
                  { label: '2f1', sub: 'D2', pct: sim.d2, color: '#0284c7' },
                  { label: '3f1', sub: 'D3', pct: sim.d3, color: '#dc2626' },
                  { label: '4f1', sub: 'D4', pct: sim.d4, color: '#0284c7' },
                  { label: '5f1', sub: 'D5', pct: sim.d5, color: '#dc2626' },
                ].map((bar, idx) => {
                  const bx = 66 + idx * 58;
                  const barW = 34;
                  const clampedPct = Math.min(100, bar.pct);
                  const barH = Math.max(2, (clampedPct / 100) * 165);
                  const by = 210 - barH;
                  return (
                    <g key={bar.label}>
                      <rect
                        x={bx}
                        y={by}
                        width={barW}
                        height={barH}
                        rx="4"
                        fill={bar.color}
                        fillOpacity={idx === 0 ? 0.9 : 0.85}
                      />
                      <text
                        x={bx + barW / 2}
                        y={by - 6}
                        textAnchor="middle"
                        fill="#0f172a"
                        fontSize="10.5"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {idx === 0 ? '100%' : `${bar.pct.toFixed(1)}%`}
                      </text>
                      <text
                        x={bx + barW / 2}
                        y="226"
                        textAnchor="middle"
                        fill="#0f172a"
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {renderSvgNotation(bar.label, 11)}
                      </text>
                      <text
                        x={bx + barW / 2}
                        y="240"
                        textAnchor="middle"
                        fill="#64748b"
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {idx === 0 ? bar.sub : renderSvgNotation(bar.sub, 10)}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="flex items-center justify-between text-[11px] text-slate-600">
                <span>Blue bars: Even (<MathFormula formula="D2, D4" />)</span>
                <span>Red bars: Odd (<MathFormula formula="D3, D5" />)</span>
              </div>
            </div>
          </div>

          {/* 4 Interactive Parameter Sliders */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                Fine-Tune Amplifier Operating Conditions
              </span>
              {activePreset && (
                <span className="text-slate-500 hidden sm:inline">
                  Preset: <strong className="text-slate-700">{activePreset.label}</strong>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600">Input Drive Swing</span>
                  <span className="font-mono font-semibold text-indigo-700 tabular-nums">
                    {drivePct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={170}
                  step={5}
                  value={drivePct}
                  onChange={(e) => {
                    setActivePresetId('custom');
                    setDrivePct(parseInt(e.target.value, 10));
                  }}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600">Q-Point Offset</span>
                  <span className="font-mono font-semibold text-sky-700 tabular-nums">
                    {biasOffsetPct > 0 ? `+${biasOffsetPct}%` : `${biasOffsetPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  step={3}
                  value={biasOffsetPct}
                  onChange={(e) => {
                    setActivePresetId('custom');
                    setBiasOffsetPct(parseInt(e.target.value, 10));
                  }}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600">BJT Curve Nonlinearity</span>
                  <span className="font-mono font-semibold text-amber-700 tabular-nums">
                    {curvaturePct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={35}
                  step={1}
                  value={curvaturePct}
                  onChange={(e) => {
                    setActivePresetId('custom');
                    setCurvaturePct(parseInt(e.target.value, 10));
                  }}
                  className="w-full accent-amber-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600">Class B Dead-Zone</span>
                  <span className="font-mono font-semibold text-rose-700 tabular-nums">
                    {deadZonePct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={32}
                  step={2}
                  value={deadZonePct}
                  onChange={(e) => {
                    setActivePresetId('custom');
                    setDeadZonePct(parseInt(e.target.value, 10));
                  }}
                  className="w-full accent-rose-600"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 03: LINEAR DISTORTION (AMPLITUDE & PHASE) + INTERMODULATION
       * ==================================================================*/}
      <section id="t13-step3" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50/70 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono font-semibold text-sky-700 mb-1">
              STEP 03 · MULTI-FREQUENCY SIGNALS (LINEAR VS. IMD)
            </p>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Amplitude &amp; Phase Distortion vs. Two-Tone Intermodulation (IMD)
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              In Step 02 we tested a single pure sine wave. Real music, speech, pulses, and radio signals carry <strong>multiple frequencies at once</strong>. Use Tab 1 to see how unequal gain or delay warps a 3-tone pulse without inventing new frequencies, then open Tab 2 to see why two close radio tones create unfilterable ghost signals inside a nonlinear amplifier.
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg shrink-0"
            role="tablist"
            aria-label="Multi-frequency distortion visualizers"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sec3Tab === 'linear'}
              onClick={() => setSec3Tab('linear')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                sec3Tab === 'linear'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1. Amplitude &amp; Phase (Linear)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sec3Tab === 'imd'}
              onClick={() => setSec3Tab('imd')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                sec3Tab === 'imd'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2. Two-Tone IMD (Nonlinear)
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {sec3Tab === 'linear' ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-7 space-y-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-800 inline-flex items-center gap-1.5">
                      <Waves className="w-3.5 h-3.5 text-sky-600" />
                      3-TONE COMPOSITE PULSE (<MathFormula formula="f1 + (1/3)·3f1 + (1/5)·5f1" />)
                    </span>
                    <div className="inline-flex p-0.5 bg-slate-200/80 rounded-lg">
                      {(
                        [
                          { id: 'ideal', label: '1. Ideal' },
                          { id: 'amplitude', label: '2. Amplitude Roll-Off' },
                          { id: 'phase', label: '3. Phase Shift' },
                        ] as { id: LinearDemoMode; label: string }[]
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setLinearMode(m.id)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                            linearMode === m.id
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <svg
                    viewBox="0 0 600 192"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Composite multi-harmonic waveform demonstrating linear amplitude distortion versus phase distortion"
                  >
                    <line x1="44" y1="96" x2="556" y2="96" stroke="#cbd5e1" strokeWidth="1.2" />
                    <path
                      d={linearWave.refPath}
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="1.8"
                      strokeDasharray="5 3"
                    />
                    <path
                      d={linearWave.outPath}
                      fill="none"
                      stroke={
                        linearMode === 'ideal'
                          ? '#059669'
                          : linearMode === 'amplitude'
                          ? '#0284c7'
                          : '#d97706'
                      }
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                    <text x="48" y="24" fill="#475569" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                      Dashed = Original 3-Tone Input · Solid = Amplifier Output
                    </text>
                  </svg>
                </div>

                {/* Live 3-Tone Ingredient Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    {
                      tone: 'f1',
                      role: 'Low Tone (Main Body)',
                      gain: '100%',
                      timing: 'On time (0°)',
                      changed: false,
                    },
                    {
                      tone: '3f1',
                      role: 'Mid Tone (Sharp Edges)',
                      gain: linearMode === 'amplitude' ? '35% (Shrunk)' : '100%',
                      timing: linearMode === 'phase' ? 'Shifted (+77°)' : 'On time (0°)',
                      changed: linearMode !== 'ideal',
                    },
                    {
                      tone: '5f1',
                      role: 'High Tone (Fine Corners)',
                      gain: linearMode === 'amplitude' ? '8% (Almost Gone)' : '100%',
                      timing: linearMode === 'phase' ? 'Shifted (+138°)' : 'On time (0°)',
                      changed: linearMode !== 'ideal',
                    },
                  ].map((item) => (
                    <div
                      key={item.tone}
                      className={`rounded-lg border px-3 py-2.5 text-xs ${
                        !item.changed
                          ? 'bg-emerald-50/50 border-emerald-200/80'
                          : linearMode === 'amplitude'
                          ? 'bg-sky-50/70 border-sky-300'
                          : 'bg-amber-50/70 border-amber-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 font-mono font-bold text-slate-900">
                        <MathFormula formula={item.tone} />
                        <span className="text-[10px] font-sans font-semibold text-slate-500">
                          {item.role}
                        </span>
                      </div>
                      <div className="mt-1.5 space-y-0.5 text-[11px] font-mono">
                        <div className="text-slate-700">
                          Gain:{' '}
                          <strong
                            className={
                              linearMode === 'amplitude' && item.changed
                                ? 'text-sky-700'
                                : 'text-emerald-700'
                            }
                          >
                            {item.gain}
                          </strong>
                        </div>
                        <div className="text-slate-700">
                          Timing:{' '}
                          <strong
                            className={
                              linearMode === 'phase' && item.changed
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                            }
                          >
                            {item.timing}
                          </strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="xl:col-span-5 space-y-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                  <div className="text-sm font-bold text-slate-900">
                    {linearMode === 'ideal'
                      ? '1. Ideal Distortionless Amplification'
                      : linearMode === 'amplitude'
                      ? '2. Amplitude (Frequency) Distortion'
                      : '3. Phase (Delay) Distortion'}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {linearMode === 'ideal'
                      ? 'All three tones (f1, 3f1, 5f1) receive the exact same gain (100%) and arrive on time together. The solid green output overlaps the dashed input shape faithfully.'
                      : linearMode === 'amplitude'
                      ? 'When amplifier gain drops at high frequencies (above fH), the fast 3f1 and 5f1 tones shrink while f1 stays strong. Without those high-frequency corners, the crisp square-like pulse rounds off into a dull hump.'
                      : 'Here ALL three tones keep 100% of their original amplitude, but the amplifier delays 3f1 and 5f1 differently than f1. Because the three waves no longer peak together, the combined waveform tilts and spikes completely!'}
                  </p>
                </div>

                {/* Plain-English Everyday Analogy */}
                <div
                  className={`rounded-xl border p-4 space-y-1.5 ${
                    linearMode === 'ideal'
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : linearMode === 'amplitude'
                      ? 'bg-sky-50/60 border-sky-200'
                      : 'bg-amber-50/60 border-amber-200'
                  }`}
                >
                  <div className="text-[11px] font-mono font-bold text-slate-800">
                    EVERYDAY MUSIC ANALOGY
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {linearMode === 'ideal'
                      ? 'Like a hi-fi sound system that boosts bass, midrange, and treble equally while keeping every musician perfectly in sync.'
                      : linearMode === 'amplitude'
                      ? 'Like turning the treble knob all the way down on a speaker—bass stays loud, high notes fade out, and sharp sounds become muffled and rounded.'
                      : 'Like a band playing at the exact right volume, but the drummer and guitarist fall out of sync—every note is still 100% loud, yet the combined beat sounds scrambled.'}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-900 text-slate-100 px-3.5 py-2.5 text-xs leading-relaxed">
                  <strong>Key Exam Rule:</strong> In both Amplitude and Phase distortion, the output still contains ONLY{' '}
                  <MathFormula formula="f1, 3f1, 5f1" className="text-white" />—<strong>zero new frequencies</strong> are created.
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-slate-800">
                    TWO-TONE IMD SPECTRUM (<MathFormula formula="f1 = 10.0 MHz" />, <MathFormula formula="f2 = 10.1 MHz" />)
                  </span>
                  <span className="font-mono text-rose-700 font-semibold">
                    3rd-Order Spurs Land In-Band!
                  </span>
                </div>

                <svg
                  viewBox="0 0 600 226"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Two-tone intermodulation distortion frequency spectrum showing wanted signals at 10.0 and 10.1 MHz flanked by unfilterable 3rd-order IMD spurs at 9.9 and 10.2 MHz"
                >
                  {/* Passband highlight rectangle */}
                  <rect
                    x="184"
                    y="28"
                    width="232"
                    height="144"
                    rx="8"
                    fill="#fef2f2"
                    stroke="#fca5a5"
                    strokeWidth="1.4"
                    strokeDasharray="5 4"
                  />
                  <text x="300" y="20" textAnchor="middle" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    PASSBAND (9.8–10.3 MHz) · CANNOT FILTER OUT!
                  </text>

                  {/* Baseline frequency axis */}
                  <line x1="28" y1="172" x2="572" y2="172" stroke="#334155" strokeWidth="1.8" />
                  <text x="572" y="218" textAnchor="end" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    Frequency →
                  </text>

                  {/* Spectral spikes with exact MHz examples */}
                  {[
                    { x: 74, h: 46, label: 'f2−f1', mhz: '0.1 MHz', color: '#94a3b8', tag: 'Filterable' },
                    { x: 220, h: 68, label: '2f1−f2', mhz: '9.9 MHz', color: '#dc2626', tag: '3rd IMD' },
                    { x: 274, h: 122, label: 'f1', mhz: '10.0 MHz', color: '#4f46e5', tag: 'Wanted' },
                    { x: 326, h: 122, label: 'f2', mhz: '10.1 MHz', color: '#4f46e5', tag: 'Wanted' },
                    { x: 380, h: 68, label: '2f2−f1', mhz: '10.2 MHz', color: '#dc2626', tag: '3rd IMD' },
                    { x: 472, h: 46, label: '2f1', mhz: '20.0 MHz', color: '#94a3b8', tag: 'Filterable' },
                    { x: 534, h: 46, label: 'f1+f2', mhz: '20.1 MHz', color: '#94a3b8', tag: 'Filterable' },
                  ].map((s) => (
                    <g key={s.label}>
                      <line
                        x1={s.x}
                        y1="172"
                        x2={s.x}
                        y2={172 - s.h}
                        stroke={s.color}
                        strokeWidth={s.tag === 'Wanted' ? 5 : 3.5}
                        strokeLinecap="round"
                      />
                      <circle cx={s.x} cy={172 - s.h} r="3.5" fill={s.color} />
                      <text
                        x={s.x}
                        y={172 - s.h - 8}
                        textAnchor="middle"
                        fill={s.color === '#94a3b8' ? '#475569' : s.color}
                        fontSize="10.5"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {renderSvgNotation(s.label, 10.5)}
                      </text>
                      <text
                        x={s.x}
                        y="188"
                        textAnchor="middle"
                        fill={s.color === '#94a3b8' ? '#475569' : s.color}
                        fontSize="9.5"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {s.mhz}
                      </text>
                      <text
                        x={s.x}
                        y="202"
                        textAnchor="middle"
                        fill="#64748b"
                        fontSize="9"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {s.tag}
                      </text>
                    </g>
                  ))}
                </svg>

                {/* Color Legend */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 border-t border-slate-200/80 text-[11px] font-medium text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                    Wanted Inputs (10.0, 10.1 MHz)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                    In-Band 3rd-Order IMD (9.9, 10.2 MHz)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                    Far-Away Harmonics (Easily Filtered)
                  </span>
                </div>
              </div>

              <div className="xl:col-span-5 space-y-3">
                <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 space-y-3">
                  <div className="text-sm font-bold text-slate-900 inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    Why IMD Is Worse Than Harmonic Distortion (3 Steps)
                  </div>

                  <ol className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <li>
                      <strong>1. Feed Two Close Radio Channels:</strong> Suppose a nonlinear amplifier receives two neighboring signals at{' '}
                      <MathFormula formula="f1 = 10.0 MHz" /> and <MathFormula formula="f2 = 10.1 MHz" />.
                    </li>
                    <li>
                      <strong>2. Harmonics Land Far Away:</strong> Ordinary harmonics (<MathFormula formula="2f1 = 20.0 MHz" />) and 2nd-order beats (<MathFormula formula="0.1 MHz" />, <MathFormula formula="20.1 MHz" />) sit far outside the band—a simple filter deletes them easily.
                    </li>
                    <li>
                      <strong>3. 3rd-Order IMD Lands Right Next Door:</strong> Because the curved transistor mixes both tones together, it invents ghost signals at{' '}
                      <MathFormula formula="2f1 − f2 = 9.9 MHz" /> and <MathFormula formula="2f2 − f1 = 10.2 MHz" />—trapped <strong>inside the passband</strong> where no filter can erase them without killing the wanted channels!
                    </li>
                  </ol>
                </div>

                <div className="rounded-lg bg-slate-900 text-slate-100 px-3.5 py-2.5 text-xs leading-relaxed">
                  <strong>One-Line Takeaway:</strong> Harmonics are easy to filter because they sit far away; 3rd-order IMD is dangerous because it jams neighboring channels right inside your operating band.
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
       * STEP 04: TOPIC 1.3 CLASSROOM CONCEPT CHECK
       * ==================================================================*/}
      <section id="t13-step4" className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono font-semibold text-indigo-600 mb-0.5">
              STEP 04 · CLASSROOM WRAP-UP &amp; CONCEPT CHECK
            </p>
            <h3 className="text-lg font-bold text-slate-900">
              Topic 1.3 Mastery Check ({correctCount} / {TOPIC3_QUESTIONS.length} Correct)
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
          {TOPIC3_QUESTIONS.map((q, idx) => {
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
