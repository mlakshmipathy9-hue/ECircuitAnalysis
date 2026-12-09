import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import { MathFormula, RichMathText, renderSvgNotation } from './MathFormula';

interface Topic3DistortionProps {
  onAskTutor: (prompt: string) => void;
}

/* ============================================================================
 * 01. INTERACTIVE NONLINEAR DISTORTION LAB PRESETS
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
      'Baseline linear amplification: Q-point centered between Cutoff and Saturation with small signal swing—pure sine wave, single fundamental bar at `f1`, and Total Harmonic Distortion (THD) < 1%.',
  },
  {
    id: 'asym-clip',
    label: '2. Off-Center Q-Point (D2)',
    drivePct: 95,
    biasOffsetPct: 32,
    curvaturePct: 4,
    deadZonePct: 0,
    summary:
      'Asymmetric clipping: shifting the Q-point toward one rail flattens one peak more than the other, causing the blue 2nd-harmonic bar (`D2`) to surge—measured directly via the 3-Point Oscilloscope formula.',
  },
  {
    id: 'sym-clip',
    label: '3. Symmetric Clipping (D3, D5)',
    drivePct: 145,
    biasOffsetPct: 0,
    curvaturePct: 2,
    deadZonePct: 0,
    summary:
      'Overdriven centered Q-point clips both positive and negative peaks equally—even harmonics cancel while red odd-harmonic bars (`D3, D5`) dominate the spectrum.',
  },
  {
    id: 'crossover',
    label: '4. Class B Crossover',
    drivePct: 75,
    biasOffsetPct: 0,
    curvaturePct: 0,
    deadZonePct: 24,
    summary:
      'Flat `0.7 V` dead-zone around every zero crossing pinches the sine wave symmetrically, injecting harsh odd harmonics (`D3, D5`)—eliminated by adding slight Class AB standby bias.',
  },
  {
    id: 'soft-exp',
    label: '5. BJT Curve Nonlinearity',
    drivePct: 78,
    biasOffsetPct: 0,
    curvaturePct: 26,
    deadZonePct: 0,
    summary:
      'Even before hard rail clipping, large input swings ride the exponential BJT `IC`–`VBE` curve: positive peaks stretch while negative troughs compress, generating dominant even 2nd harmonic (`D2`).',
  },
];

/* ============================================================================
 * 02. TOPIC 1.3 CONCEPT CHECK QUESTIONS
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
  {
    id: 't13-q4',
    prompt:
      'Two close radio channels (`f1 = 10.0 MHz`, `f2 = 10.1 MHz`) pass through a nonlinear amplifier. Why are 3rd-order Intermodulation Distortion (IMD) products (`9.9 MHz`, `10.2 MHz`) far harder to remove than harmonics (`20.0 MHz`)?',
    options: [
      { id: 'a', text: 'Because harmonics have higher voltage amplitude than the fundamental signal.' },
      { id: 'b', text: 'Because `9.9 MHz` and `10.2 MHz` sit right inside the operating passband beside the wanted channels, so narrowing the output filter also cuts the wanted signals.' },
      { id: 'c', text: 'Because Intermodulation Distortion (IMD) is a form of linear distortion that cannot be measured.' },
      { id: 'd', text: 'Because bandpass filters can only block frequencies below `1 MHz`.' },
    ],
    correctId: 'b',
    explanation:
      'Harmonics like `2f1 = 20.0 MHz` sit far outside the `9.8–10.3 MHz` bandpass doorway and are blocked effortlessly. By contrast, `2f1 − f2 = 9.9 MHz` and `2f2 − f1 = 10.2 MHz` stand shoulder-to-shoulder inside the passband—shrinking a real filter to block them cuts straight into `10.0 MHz` and `10.1 MHz` too.',
  },
];

export const Topic3Distortion: React.FC<Topic3DistortionProps> = ({
  onAskTutor,
}) => {
  // Step 03 interactive nonlinear harmonic & clipping lab state (starts at 1. Clean Class A)
  const [drivePct, setDrivePct] = useState<number>(60);
  const [biasOffsetPct, setBiasOffsetPct] = useState<number>(0);
  const [curvaturePct, setCurvaturePct] = useState<number>(2);
  const [deadZonePct, setDeadZonePct] = useState<number>(0);
  const [activePresetId, setActivePresetId] = useState<string>('clean');

  // Step 04 two-tone IMD bandpass filter doorway state
  const [imdFilterMode, setImdFilterMode] = useState<'normal' | 'tight'>('normal');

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
        'Crossover dead-zone pinches zero crossings symmetrically, creating strong odd harmonics (`D3, D5`).';
    } else if (isClippingTop && isClippingBottom) {
      diagnosis =
        'Both positive and negative peaks hit the supply rails (symmetric clipping) → strong odd harmonics (`D3, D5`).';
    } else if (isClippingTop || isClippingBottom) {
      diagnosis =
        'Off-center Q-point clips one side flat (asymmetric clipping) → large 2nd (`D2`) and 3rd (`D3`) harmonics.';
    } else if (d2 > 2.5) {
      diagnosis =
        'Smooth BJT exponential curvature stretches one half-cycle → dominant 2nd harmonic (`D2`).';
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

  // Compute clean 1-cycle side-by-side illustrative waveforms for Card A (Amplitude) & Card B (Phase)
  const linearCardWaves = useMemo(() => {
    const x0 = 18;
    const w = 364;
    const cy = 78;
    const amp = 44;
    const pts = 140;

    const idealPts: string[] = [];
    const ampOutPts: string[] = [];
    const ampF3Pts: string[] = [];
    const phaseOutPts: string[] = [];
    const phaseF3Pts: string[] = [];

    for (let i = 0; i <= pts; i++) {
      const frac = i / pts;
      const t = frac * 2 * Math.PI; // 1 clear cycle
      const x = x0 + frac * w;
      const cmd = i === 0 ? 'M' : 'L';

      const f1 = Math.sin(t);
      const f3Ideal = 0.42 * Math.sin(3 * t);
      const ideal = f1 + f3Ideal;

      // Amplitude distortion: 3f1 shrunk to 25% (high-frequency roll-off)
      const f3Amp = 0.1 * Math.sin(3 * t);
      const ampOut = f1 + f3Amp;

      // Phase distortion: 3f1 keeps 100% height, shifted in time by +1.5 rad
      const f3Phase = 0.42 * Math.sin(3 * t + 1.5);
      const phaseOut = f1 + f3Phase;

      const scale = 0.85;
      idealPts.push(`${cmd} ${x.toFixed(1)} ${(cy - ideal * amp * scale).toFixed(1)}`);
      ampOutPts.push(`${cmd} ${x.toFixed(1)} ${(cy - ampOut * amp * scale).toFixed(1)}`);
      ampF3Pts.push(`${cmd} ${x.toFixed(1)} ${(cy - f3Amp * amp * scale).toFixed(1)}`);
      phaseOutPts.push(`${cmd} ${x.toFixed(1)} ${(cy - phaseOut * amp * scale).toFixed(1)}`);
      phaseF3Pts.push(`${cmd} ${x.toFixed(1)} ${(cy - f3Phase * amp * scale).toFixed(1)}`);
    }

    return {
      ideal: idealPts.join(' '),
      ampOut: ampOutPts.join(' '),
      ampF3: ampF3Pts.join(' '),
      phaseOut: phaseOutPts.join(' '),
      phaseF3: phaseF3Pts.join(' '),
    };
  }, []);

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
            Why amplified waveforms deviate from an exact scaled replica of the input—contrasting linear distortion (amplitude and phase) against nonlinear distortion (Total Harmonic Distortion (THD), Intermodulation Distortion (IMD), and Class B crossover).
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Explain the difference between linear distortion (amplitude/phase) and nonlinear distortion (Total Harmonic Distortion THD, Intermodulation Distortion IMD, crossover), and derive the 3-point oscilloscope formula for 2nd-harmonic distortion D2.'
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors whitespace-nowrap shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          Ask AI Tutor about Topic 1.3
        </button>
      </div>

      {/* ==================== 5-STEP LECTURE FLOW STRIP ==================== */}
      <nav
        aria-label="Topic 1.3 classroom flow"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
      >
        {[
          { id: 't13-step1', step: 'STEP 1', title: 'What Is Distortion?' },
          { id: 't13-step2', step: 'STEP 2', title: 'Linear (Amplitude & Phase)' },
          { id: 't13-step3', step: 'STEP 3', title: 'Nonlinear: Harmonics (THD)' },
          { id: 't13-step4', step: 'STEP 4', title: 'Nonlinear: Two-Tone (IMD)' },
          { id: 't13-step5', step: 'STEP 5', title: 'Classroom Mastery Check' },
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
       * STEP 01: WHAT IS DISTORTION? (LINEAR VS. NONLINEAR ROADMAP)
       * ==================================================================*/}
      <section id="t13-step1" className="space-y-5 scroll-mt-20">
        <div>
          <p className="text-xs font-mono font-semibold text-indigo-600 mb-1">
            STEP 01 · FIRST PRINCIPLE &amp; CLASSIFICATION
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            Ideal Amplification vs. Distortion — Why “Linear” vs. “Nonlinear”?
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Begin with the exact goal of amplification, define distortion, and split all amplifier distortion cleanly into two families before exploring each one in turn.
          </p>
        </div>

        {/* Ideal Amplification Definition + Visual Contrast + Linear vs Nonlinear Roadmap */}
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
                  <MathFormula formula="Av" /> and uniform time delay across all signal frequencies).
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  <strong>Definition of Distortion:</strong>{' '}
                  <span className="font-semibold text-rose-800">
                    Any unwanted change in the waveform shape between the input and the amplified output is called distortion.
                  </span>{' '}
                  Whenever constant gain, uniform delay, or straight-line linearity breaks down, the output deviates from{' '}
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
                  <path d="M 24 68 Q 66 50 108 68 T 192 68" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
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
                  <path d="M 240 68 Q 282 26 324 68 T 408 68" fill="none" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="4 3" />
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

            {/* Why Named "Linear" vs. "Nonlinear"? + Clean Roadmap Cards (No Repetition) */}
            <div className="pt-3 border-t border-slate-200/80 space-y-3">
              <div className="rounded-lg bg-amber-50/80 border border-amber-200 px-4 py-2.5">
                <div className="text-[11px] font-mono font-bold text-amber-900">
                  WHY ARE THEY NAMED “LINEAR” VS. “NONLINEAR” DISTORTION?
                </div>
                <p className="text-xs text-slate-700 leading-relaxed mt-1">
                  The names depend on whether the circuit still obeys <strong>linearity (superposition)</strong>—not on whether the waveform looks bent. Feed a <strong>single pure sine wave</strong> as a test: a <strong>linear</strong> circuit keeps it a pure sine wave at the exact same frequency, while a <strong>nonlinear</strong> circuit warps it and invents brand-new frequencies.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-sky-800">
                      FAMILY 1 · LINEAR DISTORTION
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-sky-700">
                      Covered in Step 02 →
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong>Obeys superposition · Creates ZERO new frequencies.</strong> Happens even at tiny signals because linear capacitors (<MathFormula formula="CC, CE, Cπ, Cµ" />) treat different frequencies unequally.
                  </p>
                  <ul className="text-xs text-slate-700 space-y-1 pl-4 list-disc">
                    <li><strong>Amplitude (Frequency) Distortion:</strong> Unequal gain <MathFormula formula="|Av(f)|" /> across frequency.</li>
                    <li><strong>Phase (Delay) Distortion:</strong> Unequal time delay across frequency components.</li>
                  </ul>
                </div>

                <div className="rounded-xl bg-rose-50/70 border border-rose-200 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-rose-800">
                      FAMILY 2 · NONLINEAR DISTORTION
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-rose-700">
                      Covered in Steps 03 &amp; 04 →
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong>Violates superposition · INVENTS brand-new frequencies.</strong> Happens at large signals or poor biasing when the transistor curve bends, clips against rails, or hits a dead zone.
                  </p>
                  <ul className="text-xs text-slate-700 space-y-1 pl-4 list-disc">
                    <li><strong>Harmonic Distortion (THD) &amp; Class B Crossover:</strong> 1-tone test creates integer multiples (<MathFormula formula="2f1, 3f1, 4f1" />).</li>
                    <li><strong>Intermodulation Distortion (IMD):</strong> 2-tone test creates cross-multiplied sidebands (<MathFormula formula="f1 ± f2, 2f1 − f2" />).</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: LINEAR DISTORTION (AMPLITUDE & PHASE — ZERO NEW FREQUENCIES)
       * ==================================================================*/}
      <section id="t13-step2" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-sky-50/50 space-y-2">
          <p className="text-xs font-mono font-semibold text-sky-700">
            STEP 02 · FAMILY 1 — LINEAR DISTORTION (ZERO NEW FREQUENCIES)
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            Amplitude (Frequency) Distortion vs. Phase (Delay) Distortion
          </h3>
          <p className="text-sm text-slate-600">
            A linear circuit never harms a single pure sine wave—but real speech, music, and digital pulses are built from <strong>multiple frequencies added together</strong>. Compare how unequal gain (Amplitude Distortion) or unequal delay (Phase Distortion) warps a multi-tone signal without inventing a single new frequency.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Prerequisite Concept: Single Tone vs. Multiple Tones */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono font-bold text-indigo-800">
                START HERE · WHY SINGLE TONE STAYS PURE, WHILE MULTIPLE TONES DISTORT
              </div>
              <span className="text-[11px] font-mono font-semibold text-indigo-700 bg-white border border-indigo-200 px-2 py-0.5 rounded">
                Linear Distortion Only Appears With 2+ Frequencies
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Left: Single Tone */}
              <div className="rounded-lg bg-white border border-emerald-200 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-slate-900">
                    1. Single Tone (1 Pure Frequency, e.g., <MathFormula formula="f1 = 1 kHz" />)
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-emerald-700">
                    Shape Unchanged ✓
                  </span>
                </div>

                <svg
                  viewBox="0 0 380 96"
                  className="w-full h-auto block rounded bg-emerald-50/40 border border-emerald-100"
                  role="img"
                  aria-label="Single pure sine wave passing through a linear amplifier remains a pure sine wave even if scaled or shifted in time"
                >
                  <line x1="14" y1="50" x2="366" y2="50" stroke="#cbd5e1" strokeWidth="1" />
                  {/* Input pure sine wave (dashed) */}
                  <path
                    d="M 18 50 Q 62 24 106 50 T 194 50 T 282 50 T 362 50"
                    fill="none"
                    stroke="#94a3b8"
                    strokeWidth="1.6"
                    strokeDasharray="4 3"
                  />
                  {/* Output pure sine wave: slightly smaller & shifted right by Δt — STILL A PURE SINE! */}
                  <path
                    d="M 32 50 Q 76 18 120 50 T 208 50 T 296 50 T 366 42"
                    fill="none"
                    stroke="#059669"
                    strokeWidth="2.5"
                  />
                  <text x="190" y="14" textAnchor="middle" fill="#065f46" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    Scaled taller/shorter or shifted in time → STILL a 100% pure sine!
                  </text>
                  <text x="190" y="88" textAnchor="middle" fill="#047857" fontSize="8.8" fontWeight="600">
                    Dashed = Input {renderSvgNotation('f1', 8.8)} · Solid = Output {renderSvgNotation('f1', 8.8)} (Exact Sine Shape Kept)
                  </text>
                </svg>

                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong>What is a Single Tone?</strong> A signal containing <strong>only one frequency</strong> (a pure sine wave like a tuning fork or test oscillator). In a linear circuit, changing its gain only makes it taller/shorter, and shifting its phase only slides it slightly left/right in time—its <strong>waveform shape stays a pure sine wave</strong>.
                </p>
              </div>

              {/* Right: Multiple Tones */}
              <div className="rounded-lg bg-white border border-sky-200 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-slate-900">
                    2. Multiple Tones (Real Speech, Music, Pulses: <MathFormula formula="f1 + 3f1 + 5f1" />)
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-sky-700">
                    Shape Warps!
                  </span>
                </div>

                <svg
                  viewBox="0 0 380 96"
                  className="w-full h-auto block rounded bg-sky-50/40 border border-sky-100"
                  role="img"
                  aria-label="Multi-tone composite wave changing shape when different frequency components receive unequal gain or unequal time delay"
                >
                  <line x1="14" y1="50" x2="366" y2="50" stroke="#cbd5e1" strokeWidth="1" />
                  {/* Ideal flat-top composite input (dashed) */}
                  <path
                    d="M 18 50 C 32 16, 46 26, 62 24 C 78 22, 92 16, 106 50 C 120 84, 134 74, 150 76 C 166 78, 180 84, 194 50 C 208 16, 222 26, 238 24 C 254 22, 268 16, 282 50 C 296 84, 310 74, 326 76 C 342 78, 356 84, 366 56"
                    fill="none"
                    stroke="#94a3b8"
                    strokeWidth="1.6"
                    strokeDasharray="4 3"
                  />
                  {/* Distorted output where 3f1 loses gain or shifts */}
                  <path
                    d="M 18 50 Q 62 18 106 50 T 194 50 T 282 50 T 366 50"
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="2.5"
                  />
                  <text x="190" y="14" textAnchor="middle" fill="#0369a1" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    Different tones get different gain or delay → Combined shape warps!
                  </text>
                  <text x="190" y="88" textAnchor="middle" fill="#0369a1" fontSize="8.8" fontWeight="600">
                    Dashed = Original Multi-Tone Pulse · Solid = Warped Output (Same Frequencies)
                  </text>
                </svg>

                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong>What are Multiple Tones?</strong> Real-world waveforms—human voice, music chords, and digital pulses—are <strong>sums of many frequencies at once</strong> (low, mid, and high tones added together). If the amplifier boosts or delays those tones <em>unequally</em>, they no longer add up the same way, so the combined shape changes (creating <strong>Amplitude</strong> or <strong>Phase</strong> distortion below).
                </p>
              </div>
            </div>
          </div>

          {/* Two Linear Distortion Types Explained Side-by-Side WITH Clear Waveforms */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* TYPE A: Amplitude (Frequency) Distortion */}
            <div className="rounded-xl bg-sky-50/40 border border-sky-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-bold text-slate-900">
                  A. Amplitude (Frequency) Distortion
                </div>
                <span className="text-[11px] font-mono font-semibold text-sky-700 bg-white border border-sky-200 px-2 py-0.5 rounded">
                  Unequal Gain <MathFormula formula="|Av(f)|" />
                </span>
              </div>

              {/* Waveform Diagram A */}
              <div className="rounded-lg bg-white border border-sky-200/80 p-2.5">
                <svg
                  viewBox="0 0 400 156"
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Amplitude distortion waveform showing sharp flat-top input pulse rounding into a smooth hump because high-frequency 3f1 component loses gain"
                >
                  <text x="18" y="16" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    Input = {renderSvgNotation('f1', 9.5)} + {renderSvgNotation('3f1', 9.5)} (Dashed)  →  Output Rounded (Solid)
                  </text>
                  <line x1="16" y1="78" x2="384" y2="78" stroke="#cbd5e1" strokeWidth="1.2" />
                  {/* Shrunk 3f1 component */}
                  <path d={linearCardWaves.ampF3} fill="none" stroke="#38bdf8" strokeWidth="1.3" strokeDasharray="2 2" opacity="0.9" />
                  {/* Ideal flat-top pulse reference */}
                  <path d={linearCardWaves.ideal} fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="5 3" />
                  {/* Distorted rounded output */}
                  <path d={linearCardWaves.ampOut} fill="none" stroke="#0284c7" strokeWidth="2.8" strokeLinejoin="round" />
                  {/* Callout */}
                  <text x="200" y="145" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700">
                    {renderSvgNotation('f1', 9.5)} stays 100%, {renderSvgNotation('3f1', 9.5)} shrinks to 25% → Sharp pulse corners round off!
                  </text>
                </svg>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">
                <strong>What happens to the waveform:</strong> When gain drops below <MathFormula formula="fL" /> (coupling/bypass capacitors <MathFormula formula="CC, CE" />) or above <MathFormula formula="fH" /> (internal transistor capacitances <MathFormula formula="Cπ, Cµ" />), high-frequency components like <MathFormula formula="3f1" /> shrink while <MathFormula formula="f1" /> stays tall—rounding off sharp corners on square waves and muffling crisp treble in audio.
              </p>
              <p className="text-xs text-emerald-900 bg-emerald-50/80 border border-emerald-200/80 rounded-lg px-3 py-1.5 leading-relaxed">
                <strong>Remedy:</strong> Widen passband (<MathFormula formula="fL" /> lower, <MathFormula formula="fH" /> higher), use Cascode stages to suppress Miller capacitance, and apply negative feedback.
              </p>
            </div>

            {/* TYPE B: Phase (Delay) Distortion */}
            <div className="rounded-xl bg-amber-50/40 border border-amber-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-bold text-slate-900">
                  B. Phase (Delay) Distortion
                </div>
                <span className="text-[11px] font-mono font-semibold text-amber-800 bg-white border border-amber-200 px-2 py-0.5 rounded">
                  Unequal Delay <MathFormula formula="φ(f)" />
                </span>
              </div>

              {/* Waveform Diagram B */}
              <div className="rounded-lg bg-white border border-amber-200/80 p-2.5">
                <svg
                  viewBox="0 0 400 156"
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Phase distortion waveform showing symmetric flat-top input pulse tilting and spiking sideways because 3f1 keeps 100 percent amplitude but shifts in time relative to f1"
                >
                  <text x="18" y="16" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    Input = {renderSvgNotation('f1', 9.5)} + {renderSvgNotation('3f1', 9.5)} (Dashed)  →  Output Tilted &amp; Spiked (Solid)
                  </text>
                  <line x1="16" y1="78" x2="384" y2="78" stroke="#cbd5e1" strokeWidth="1.2" />
                  {/* Time-shifted 3f1 component (still 100% height!) */}
                  <path d={linearCardWaves.phaseF3} fill="none" stroke="#f59e0b" strokeWidth="1.4" strokeDasharray="2 2" opacity="0.85" />
                  {/* Ideal flat-top pulse reference */}
                  <path d={linearCardWaves.ideal} fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="5 3" />
                  {/* Distorted tilted/spiked output */}
                  <path d={linearCardWaves.phaseOut} fill="none" stroke="#d97706" strokeWidth="2.8" strokeLinejoin="round" />
                  {/* Callout */}
                  <text x="200" y="145" textAnchor="middle" fill="#b45309" fontSize="9.5" fontWeight="700">
                    Both stay 100% tall, but {renderSvgNotation('3f1', 9.5)} shifts in time → Pulse tilts &amp; spikes!
                  </text>
                </svg>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">
                <strong>What happens to the waveform:</strong> Even if gain <MathFormula formula="|Av|" /> is 100% flat for every frequency, reactive capacitors delay fast and slow components unequally (phase shift <MathFormula formula="φ(f)" /> not proportional to <MathFormula formula="f" />). Because the peaks of <MathFormula formula="f1" /> and <MathFormula formula="3f1" /> no longer line up, the symmetric flat top tilts and spikes dramatically!
              </p>
              <p className="text-xs text-emerald-900 bg-emerald-50/80 border border-emerald-200/80 rounded-lg px-3 py-1.5 leading-relaxed">
                <strong>Remedy:</strong> Keep all signal frequencies well inside the flat midband far from <MathFormula formula="fL" /> and <MathFormula formula="fH" />, or insert phase-equalizer networks.
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-slate-900 text-slate-100 px-4 py-3 text-xs leading-relaxed">
            <strong>Key Exam Rule:</strong> In both Amplitude and Phase distortion, the output still contains ONLY the original input frequencies—<strong>zero new frequencies</strong> are created.
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 03: NONLINEAR PART A — HARMONIC DISTORTION (THD) & CLIPPING LAB
       * ==================================================================*/}
      <section id="t13-step3" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-rose-50/40 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-mono font-semibold text-rose-700 mb-1">
                STEP 03 · FAMILY 2 (PART A) — SINGLE-TONE NONLINEAR DISTORTION
              </p>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                Total Harmonic Distortion (THD), Clipping &amp; Class B Crossover Lab
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Feed <strong>one pure sine wave</strong> (<MathFormula formula="f1" />, e.g., <MathFormula formula="1 kHz" />) into a nonlinear stage. Transistor curvature, supply-rail clipping, or a Class B <MathFormula formula="0.7 V" /> dead-zone bends the sine wave and splits energy into unwanted integer multiples (<MathFormula formula="2f1, 3f1, 4f1, ..." />).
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

          {/* Clear Output Amplitude Key (I1, I2, I3, I4) + 3 Governing Formulas (Single Authoritative Spot) */}
          <div className="rounded-xl bg-white border border-indigo-200/90 p-4 space-y-3">
            <div className="rounded-lg bg-indigo-50/70 border border-indigo-200/80 p-3 space-y-1.5">
              <div className="text-[11px] font-mono font-bold text-indigo-800">
                WHAT DO <MathFormula formula="I1, I2, I3, I4" className="text-indigo-800" /> MEAN? (OUTPUT AMPLITUDE KEY)
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                By Fourier analysis, any distorted periodic output current is a sum of sine waves:{' '}
                <MathFormula formula="iC(t) = ICQ + I1·cos(ωt) + I2·cos(2ωt) + I3·cos(3ωt) + I4·cos(4ωt) + ···" />
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5 text-[11px] text-slate-700 pt-0.5">
                <div><MathFormula formula="I1" /> = wanted fundamental (<MathFormula formula="f1" />)</div>
                <div><MathFormula formula="I2" /> = 2nd harmonic (<MathFormula formula="2f1" />)</div>
                <div><MathFormula formula="I3" /> = 3rd harmonic (<MathFormula formula="3f1" />)</div>
                <div><MathFormula formula="I4" /> = 4th harmonic (<MathFormula formula="4f1" />)</div>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                <em>Note:</em> Across a resistive load <MathFormula formula="RL" />, output voltages scale identically (<MathFormula formula="V1, V2, V3, V4" />), so <MathFormula formula="D2 = I2 / I1 = V2 / V1" />.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1">
                <div className="text-[11px] font-mono font-semibold text-indigo-700">
                  TOTAL HARMONIC DISTORTION (THD)
                </div>
                <div className="text-sm font-semibold">
                  <MathFormula formula="THD = D = √(D2^2 + D3^2 + D4^2 + ···)" />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong>Worked Example:</strong> If <MathFormula formula="D2 = 6%" /> and <MathFormula formula="D3 = 8%" />, then <MathFormula formula="THD = √(6^2 + 8^2) = 10%" /> (not 14%).
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1">
                <div className="text-[11px] font-mono font-semibold text-indigo-700">
                  3-POINT OSCILLOSCOPE METHOD (2ND HARM.)
                </div>
                <div className="text-sm font-semibold">
                  <MathFormula formula="D2 = [(1/2)·(Imax + Imin) − ICQ] / (Imax − Imin)" />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Measures 2nd-harmonic asymmetry directly from peak (<MathFormula formula="Imax" />), trough (<MathFormula formula="Imin" />), and quiescent current <MathFormula formula="ICQ" />.
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1">
                <div className="text-[11px] font-mono font-semibold text-indigo-700">
                  TOTAL DISTORTED OUTPUT POWER
                </div>
                <div className="text-sm font-semibold">
                  <MathFormula formula="PT = P1 · (1 + D^2)" />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Even at a severe 10% THD (<MathFormula formula="D = 0.1" />), harmonics add just 1% extra power (<MathFormula formula="1.01×" />)—yet sound visibly harsh!
                </p>
              </div>
            </div>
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
              <RichMathText text={activePreset.summary} inline />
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

                <line x1="56" y1="128" x2="556" y2="128" stroke="#cbd5e1" strokeWidth="1.2" />
                <text x="52" y="132" textAnchor="end" fill="#64748b" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                  0 V
                </text>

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

                <path
                  d={sim.idealPath}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="1.8"
                  strokeDasharray="5 3"
                />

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
                <RichMathText text={sim.diagnosis} inline />
              </p>
            </div>

            {/* Discrete Fourier Transform (DFT) Harmonic Spectrum Bar Chart */}
            <div className="xl:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-slate-800">
                  DISCRETE FOURIER TRANSFORM (DFT) SPECTRUM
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

                <line x1="46" y1="210" x2="358" y2="210" stroke="#334155" strokeWidth="1.6" />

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

          {/* 4 Interactive Parameter Sliders + Engineering Remedies */}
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

            <div className="pt-2 border-t border-slate-200/80 text-xs text-emerald-900 bg-emerald-50/70 border border-emerald-200/70 rounded-lg px-3.5 py-2 leading-relaxed">
              <strong>Engineering Remedies for THD &amp; Crossover:</strong> Center the quiescent operating point (<MathFormula formula="VCEQ ≈ VCC / 2" />), keep input swing below rail clipping, use balanced push-pull stages (cancels even harmonics <MathFormula formula="D2, D4" />), bias Class B into <strong>Class AB</strong> to eliminate the <MathFormula formula="0.7 V" /> dead-zone, and apply negative feedback.
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 04: NONLINEAR PART B — TWO-TONE INTERMODULATION DISTORTION (IMD)
       * ==================================================================*/}
      <section id="t13-step4" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-amber-50/40 space-y-2">
          <p className="text-xs font-mono font-semibold text-amber-800">
            STEP 04 · FAMILY 2 (PART B) — TWO-TONE NONLINEAR DISTORTION
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            Intermodulation Distortion (IMD) &amp; Why Filters Cannot Remove It
          </h3>
          <p className="text-sm text-slate-600">
            Step 03 tested <strong>one</strong> sine wave (<MathFormula formula="f1" />). Now feed <strong>two close frequencies</strong> (<MathFormula formula="f1" /> and <MathFormula formula="f2" />) simultaneously into a nonlinear amplifier: the curved characteristic cross-multiplies them into sum/difference beats (<MathFormula formula="f1 ± f2" />) and dangerous <strong>3rd-order sidebands</strong> (<MathFormula formula="2f1 − f2" /> and <MathFormula formula="2f2 − f1" />).
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-7 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-slate-800">
                  FILTER DOORWAY TEST (<MathFormula formula="f1 = 10.0 MHz" />, <MathFormula formula="f2 = 10.1 MHz" />)
                </span>
                <div className="inline-flex p-0.5 bg-slate-200/80 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setImdFilterMode('normal')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      imdFilterMode === 'normal'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    1. Normal Filter (9.8–10.3 MHz)
                  </button>
                  <button
                    type="button"
                    onClick={() => setImdFilterMode('tight')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      imdFilterMode === 'tight'
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    2. Shrink Filter to Block IMD
                  </button>
                </div>
              </div>

              <svg
                viewBox="0 0 600 248"
                className="w-full h-auto"
                role="img"
                aria-label="Graphical filter comparison showing a bandpass filter easily blocking far-away harmonics at 0.1 and 20 MHz while 3rd-order IMD spurs at 9.9 and 10.2 MHz sit inside the passband right beside wanted channels at 10.0 and 10.1 MHz"
              >
                {imdFilterMode === 'normal' ? (
                  <g>
                    <path
                      d="M 148 186 C 174 186, 178 44, 202 44 L 398 44 C 422 44, 426 186, 452 186 Z"
                      fill="#d1fae5"
                      fillOpacity="0.45"
                      stroke="#059669"
                      strokeWidth="2.2"
                    />
                    <text x="300" y="24" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      BANDPASS FILTER “OPEN DOORWAY” (9.8–10.3 MHz)
                    </text>
                    <text x="300" y="37" textAnchor="middle" fill="#b91c1c" fontSize="9.5" fontWeight="700">
                      Harmonics stay outside (Blocked) · 9.9 &amp; 10.2 MHz IMD sneak right inside!
                    </text>
                  </g>
                ) : (
                  <g>
                    <path
                      d="M 148 186 C 174 186, 178 44, 202 44 L 398 44 C 422 44, 426 186, 452 186"
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="1.4"
                      strokeDasharray="4 4"
                    />
                    <path
                      d="M 204 186 C 242 186, 260 56, 300 56 C 340 56, 358 186, 396 186 Z"
                      fill="#fef3c7"
                      fillOpacity="0.65"
                      stroke="#d97706"
                      strokeWidth="2.4"
                    />
                    <text x="300" y="24" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      NARROWED FILTER TRYING TO BLOCK 9.9 &amp; 10.2 MHz
                    </text>
                    <text x="300" y="37" textAnchor="middle" fill="#b91c1c" fontSize="9.5" fontWeight="700">
                      Sloping filter walls chop straight into wanted 10.0 &amp; 10.1 MHz signals too!
                    </text>
                  </g>
                )}

                <line x1="24" y1="186" x2="576" y2="186" stroke="#334155" strokeWidth="1.8" />
                <text x="576" y="238" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                  Frequency →
                </text>

                {[
                  { x: 68, fullH: 52, passedH: 10, label: 'f2−f1', mhz: '0.1 MHz', kind: 'blocked' as const },
                  { x: 220, fullH: 72, passedH: imdFilterMode === 'normal' ? 72 : 16, label: '2f1−f2', mhz: '9.9 MHz', kind: 'imd' as const },
                  { x: 274, fullH: 122, passedH: imdFilterMode === 'normal' ? 122 : 74, label: 'f1', mhz: '10.0 MHz', kind: 'wanted' as const },
                  { x: 326, fullH: 122, passedH: imdFilterMode === 'normal' ? 122 : 74, label: 'f2', mhz: '10.1 MHz', kind: 'wanted' as const },
                  { x: 380, fullH: 72, passedH: imdFilterMode === 'normal' ? 72 : 16, label: '2f2−f1', mhz: '10.2 MHz', kind: 'imd' as const },
                  { x: 482, fullH: 52, passedH: 10, label: '2f1', mhz: '20.0 MHz', kind: 'blocked' as const },
                  { x: 544, fullH: 52, passedH: 10, label: 'f1+f2', mhz: '20.1 MHz', kind: 'blocked' as const },
                ].map((s) => {
                  const color =
                    s.kind === 'wanted' ? '#4f46e5' : s.kind === 'imd' ? '#dc2626' : '#94a3b8';
                  const isCut = s.passedH < s.fullH;
                  const tagText =
                    s.kind === 'blocked'
                      ? '✕ Blocked'
                      : s.kind === 'wanted'
                      ? imdFilterMode === 'normal'
                        ? 'Wanted 100%'
                        : 'Cut −40%!'
                      : imdFilterMode === 'normal'
                      ? 'Trapped!'
                      : 'Reduced';
                  return (
                    <g key={s.label}>
                      {isCut && (
                        <line
                          x1={s.x}
                          y1="186"
                          x2={s.x}
                          y2={186 - s.fullH}
                          stroke={color}
                          strokeWidth="2"
                          strokeDasharray="3 3"
                          opacity="0.45"
                        />
                      )}
                      <line
                        x1={s.x}
                        y1="186"
                        x2={s.x}
                        y2={186 - s.passedH}
                        stroke={color}
                        strokeWidth={s.kind === 'wanted' ? 5 : 3.5}
                        strokeLinecap="round"
                      />
                      <circle cx={s.x} cy={186 - s.passedH} r="3.4" fill={color} />
                      <text
                        x={s.x}
                        y={186 - Math.max(s.fullH, s.passedH) - 7}
                        textAnchor="middle"
                        fill={s.kind === 'blocked' ? '#64748b' : color}
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {renderSvgNotation(s.label, 10)}
                      </text>
                      <text
                        x={s.x}
                        y="202"
                        textAnchor="middle"
                        fill={s.kind === 'blocked' ? '#64748b' : color}
                        fontSize="9.5"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {s.mhz}
                      </text>
                      <text
                        x={s.x}
                        y="216"
                        textAnchor="middle"
                        fill={
                          s.kind === 'wanted' && imdFilterMode === 'tight'
                            ? '#b45309'
                            : s.kind === 'imd' && imdFilterMode === 'normal'
                            ? '#b91c1c'
                            : '#64748b'
                        }
                        fontSize="8.8"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {tagText}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 border-t border-slate-200/80 text-[11px] font-medium text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                  Bandpass Filter (“Open Doorway”)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                  Wanted Channels (10.0, 10.1 MHz)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                  3rd-Order IMD (9.9, 10.2 MHz)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                  Blocked Out-of-Band Spurs
                </span>
              </div>
            </div>

            <div className="xl:col-span-5 space-y-3">
              <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 space-y-3">
                <div className="text-sm font-bold text-slate-900 inline-flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  Why IMD Is Worse Than THD (“Open Doorway” Analogy)
                </div>

                <ol className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <li>
                    <strong>1. The Passband Is an “Open Doorway”:</strong> Your output bandpass filter opens a window (green curve, <MathFormula formula="9.8" />–<MathFormula formula="10.3 MHz" />) so wanted channels <MathFormula formula="f1 = 10.0 MHz" /> and <MathFormula formula="f2 = 10.1 MHz" /> pass at 100%.
                  </li>
                  <li>
                    <strong>2. Harmonics Stay Outside:</strong> Unwanted harmonics (<MathFormula formula="2f1 = 20.0 MHz" />) and 2nd-order beats (<MathFormula formula="0.1 MHz" />, <MathFormula formula="20.1 MHz" />) land miles outside the green curve—the filter slams the door on them effortlessly.
                  </li>
                  <li>
                    <strong>3. 3rd-Order IMD Stands Shoulder-to-Shoulder Inside:</strong> Ghost signals at <MathFormula formula="2f1 − f2 = 9.9 MHz" /> and <MathFormula formula="2f2 − f1 = 10.2 MHz" /> sit only <MathFormula formula="0.1 MHz" /> from the wanted channels. Click <strong>“2. Shrink Filter”</strong> above to watch why tightening the filter fails: real filter walls slope rather than dropping like a brick wall, slicing straight into <MathFormula formula="10.0 MHz" /> and <MathFormula formula="10.1 MHz" /> too!
                  </li>
                </ol>
              </div>

              <div className="text-xs text-emerald-900 bg-emerald-50/70 border border-emerald-200/70 rounded-lg px-3.5 py-2 leading-relaxed">
                <strong>Engineering Remedy:</strong> Because output filters cannot erase in-band IMD, prevent it inside the amplifier—maintain high linearity (high Third-Order Intercept Point, IP3), avoid overdriving the input, and apply negative feedback.
              </div>

              <div className="rounded-lg bg-slate-900 text-slate-100 px-3.5 py-2.5 text-xs leading-relaxed">
                <strong>One-Line Takeaway:</strong> Harmonics sit far outside the filter doorway and are deleted easily; 3rd-order IMD is trapped shoulder-to-shoulder inside the passband, jamming neighboring audio or Radio Frequency (RF) channels.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 05: TOPIC 1.3 CLASSROOM CONCEPT CHECK
       * ==================================================================*/}
      <section id="t13-step5" className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono font-semibold text-indigo-600 mb-0.5">
              STEP 05 · CLASSROOM WRAP-UP &amp; CONCEPT CHECK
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
