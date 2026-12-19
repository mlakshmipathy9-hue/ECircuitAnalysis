import React, { useMemo, useState } from 'react';
import {
  Activity,
  Bookmark,
  Calculator,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Layers,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { MathFormula, renderSvgNotation } from './MathFormula';

export interface AcLabComputed {
  gmMaPerV: number;
  rpiKohm: number;
  rlEffKohm: number;
  riKohm: number;
  roKohm: number;
  avMag: number;
  avDb: number;
  fLHz: number;
  fHHz: number;
  fLiHz: number;
  fLoHz: number;
  fLeHz: number;
  fHiHz: number;
  fHoHz: number;
  bwHz: number;
  cMillerPf: number;
  currentFreqHz: number;
  currentAvMag: number;
  currentAvDb: number;
  voPeakMv: number;
  isClipped: boolean;
  bodePath: string;
  fLX: number;
  fHX: number;
  fCursorX: number;
  fCursorY: number;
  midY: number;
  minus3Y: number;
  points: { x: number; y: number }[];
}

interface Topic5AcFreqLabProps {
  icqMa: number;
  setIcqMa: (v: number) => void;
  rcKohm: number;
  setRcKohm: (v: number) => void;
  rlKohm: number;
  setRlKohm: (v: number) => void;
  cc1Uf: number;
  setCc1Uf: (v: number) => void;
  cc2Uf: number;
  setCc2Uf: (v: number) => void;
  ceUf: number;
  setCeUf: (v: number) => void;
  reKohm: number;
  setReKohm: (v: number) => void;
  beta: number;
  setBeta: (v: number) => void;
  vinMv: number;
  setVinMv: (v: number) => void;
  freqLog: number;
  setFreqLog: (v: number) => void;
  ceBypassed: boolean;
  setCeBypassed: React.Dispatch<React.SetStateAction<boolean>>;
  lab: AcLabComputed;
  onResetDefaults: () => void;
}

interface AcExperimentSpec {
  id: string;
  number: number;
  title: string;
  instruction: string;
  applyLabel: string;
  question: string;
  options: { id: string; label: string; correct: boolean; feedback: string }[];
}

interface AcQuizQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}

const AC_EXPERIMENTS: AcExperimentSpec[] = [
  {
    id: 'ac-exp-cc1',
    number: 1,
    title: 'Change CC1 and observe the lower cutoff frequency',
    instruction:
      'Lower Input Coupling Capacitor CC1 from 4.7 µF down to 0.47 µF (keeping CC2 and CE fixed), then compare fL on the Bode plot.',
    applyLabel: 'Test Small CC1 (0.47 µF)',
    question: 'What happens to lower cutoff fL when CC1 decreases?',
    options: [
      {
        id: 'a',
        label: 'fL increases because capacitive reactance XC1 = 1/(2πfCC1) stays high up to higher frequencies',
        correct: true,
        feedback:
          'Correct! Input pole fLi = 1 / [2π·(RS + Ri)·CC1] is inversely proportional to CC1, so smaller CC1 raises fL and shrinks bandwidth.',
      },
      {
        id: 'b',
        label: 'fL decreases toward 0 Hz',
        correct: false,
        feedback:
          'Smaller capacitance means larger reactance at low frequencies, pushing the roll-off corner fL higher.',
      },
      {
        id: 'c',
        label: 'Midband gain and fH change instead of fL',
        correct: false,
        feedback:
          'CC1 is shorted at midband and high frequencies, so it primarily controls the low-frequency cutoff fL.',
      },
    ],
  },
  {
    id: 'ac-exp-cc2',
    number: 2,
    title: 'Change CC2 and observe the lower cutoff frequency',
    instruction:
      'Reduce Output Coupling Capacitor CC2 (e.g., from 4.7 µF down to 0.22 µF) and observe fLo and overall fL.',
    applyLabel: 'Test Small CC2 (0.22 µF)',
    question: 'Which resistance combines with CC2 to set the output low-frequency pole fLo?',
    options: [
      {
        id: 'a',
        label: 'Series combination RC + RL (or Ro + RL)',
        correct: true,
        feedback:
          'Correct! Looking across CC2 with the dependent source open (vs = 0), Thévenin resistance is Ro + RL ≈ RC + RL, giving fLo = 1/[2π(RC+RL)CC2].',
      },
      {
        id: 'b',
        label: 'Parallel combination RS ∥ Ri',
        correct: false,
        feedback:
          'RS and Ri belong to the input loop (with CC1), whereas CC2 connects the collector (RC) to the load (RL).',
      },
      {
        id: 'c',
        label: 'Only RE determines fLo',
        correct: false,
        feedback:
          'RE pairs with CE in the emitter branch, not with output coupling capacitor CC2.',
      },
    ],
  },
  {
    id: 'ac-exp-ce',
    number: 3,
    title: 'Change CE and observe the low-frequency response',
    instruction:
      'Vary Emitter Bypass Capacitor CE (e.g., 10 µF vs 220 µF) and also toggle CE Connected vs Removed. Notice the low-frequency shelf and midband gain change.',
    applyLabel: 'Test Smaller CE (10 µF)',
    question: 'Why does CE require a much larger capacitance (µF) than CC1 and CC2 for the same low cutoff?',
    options: [
      {
        id: 'a',
        label: 'Because the Thévenin resistance seen by CE is very small (~RE ∥ re, typically tens of ohms)',
        correct: true,
        feedback:
          'Correct! Since RthE is only ~20–30 Ω while input/output loops are several kΩ, CE must be ~50–220 µF to keep fLE = 1/(2π·RthE·CE) low.',
      },
      {
        id: 'b',
        label: 'Because CE blocks DC current completely at all frequencies',
        correct: false,
        feedback:
          'All three capacitors block DC, so capacitance sizing depends on the AC Thévenin resistance seen across each capacitor.',
      },
      {
        id: 'c',
        label: 'Because CE determines upper cutoff fH',
        correct: false,
        feedback:
          'At high frequencies CE acts as a short circuit; internal Cπ and Miller CM,in govern fH.',
      },
    ],
  },
  {
    id: 'ac-exp-rl',
    number: 4,
    title: 'Change RL and observe voltage gain',
    instruction:
      'Adjust External Load RL from 20 kΩ down to 1.0 kΩ and watch |Avmid| and output amplitude Vo drop.',
    applyLabel: 'Test Heavy Load (RL = 1.0 kΩ)',
    question: 'Why does connecting a small load resistor RL sharply reduce the voltage gain of an RC-coupled amplifier?',
    options: [
      {
        id: 'a',
        label: 'Effective collector AC load R\'L = RC ∥ RL drops below both RC and RL, lowering |Av| = gm·(RC ∥ RL)',
        correct: true,
        feedback:
          'Correct! Because RL is AC-coupled in parallel with RC, a low RL loads the output and lowers both gain and output voltage swing.',
      },
      {
        id: 'b',
        label: 'RL shifts the DC bias current ICQ to zero',
        correct: false,
        feedback:
          'CC2 blocks DC from RL, so RL never changes the DC Q-point—only the AC effective collector load R\'L = RC ∥ RL.',
      },
      {
        id: 'c',
        label: 'RL increases rπ directly',
        correct: false,
        feedback:
          'rπ = β/gm is set by DC bias current and β, not the external load resistor RL.',
      },
    ],
  },
  {
    id: 'ac-exp-beta',
    number: 5,
    title: 'Change transistor β and observe gain & input resistance',
    instruction:
      'Increase β from 80 to 250 while observing rπ = β/gm, input resistance Ri = RB ∥ rπ, and fH.',
    applyLabel: 'Test High β (250)',
    question: 'At fixed collector bias IC, how does increasing transistor β affect rπ and input resistance Ri?',
    options: [
      {
        id: 'a',
        label: 'rπ = β/gm increases proportionally with β, raising Ri = RB ∥ rπ',
        correct: true,
        feedback:
          'Correct! Since gm = IC/VT depends on IC, higher β raises rπ = β/gm and increases Ri (approaching RB in the limit).',
      },
      {
        id: 'b',
        label: 'rπ drops toward zero and doubles gm',
        correct: false,
        feedback:
          'gm depends on IC/VT (not β directly at fixed IC), while rπ = β/gm rises linearly with β.',
      },
      {
        id: 'c',
        label: 'Midband voltage gain |Av| = gm·R\'L increases by 3× even with fixed IC',
        correct: false,
        feedback:
          'At fixed IC (and fixed gm), intrinsic voltage gain gm·(RC ∥ RL) stays nearly constant, though source-to-output gain Avs rises slightly due to larger Ri.',
      },
    ],
  },
  {
    id: 'ac-exp-compare',
    number: 6,
    title: 'Compare frequency response with different component values',
    instruction:
      'Click "Save Curve A to Compare" above the Bode plot with default parameters, then change RC to 8.2 kΩ or remove CE and observe both Curve A (dashed) and Live Curve B together.',
    applyLabel: 'Test High Gain (RC = 8.2 kΩ)',
    question: 'When comparing a high-RC curve against the baseline Curve A, what classic trade-off appears on the Bode plot?',
    options: [
      {
        id: 'a',
        label: 'Midband gain rises, while Miller capacitance CM,in = Cµ(1 + |Av|) increases and pulls fH lower',
        correct: true,
        feedback:
          'Correct! Gain and high-frequency bandwidth trade off directly: boosting |Avmid| multiplies Cµ at the input and reduces fH.',
      },
      {
        id: 'b',
        label: 'Both midband gain and upper cutoff fH increase together infinitely',
        correct: false,
        feedback:
          'Higher gain magnifies Miller input capacitance CM,in, increasing input RC time constant and lowering fH.',
      },
      {
        id: 'c',
        label: 'Only fL changes while midband gain stays identical',
        correct: false,
        feedback:
          'Changing RC alters R\'L = RC ∥ RL, which changes midband gain and Miller capacitance.',
      },
    ],
  },
];

const AC_QUIZ_QUESTIONS: AcQuizQuestion[] = [
  {
    id: 'acq1',
    prompt: '1. At the upper and lower −3 dB cutoff frequencies (fL and fH), by how much does voltage gain drop below midband?',
    options: [
      { id: 'a', label: 'Drops to 0.707 (1/√2) of midband gain (−3 dB, half power)' },
      { id: 'b', label: 'Drops to 0.5 of midband gain (−6 dB)' },
      { id: 'c', label: 'Drops to 0 V/V immediately' },
    ],
    correctId: 'a',
    explanation: 'Half-power (−3 dB) points correspond to |Av| = |Avmid| / √2 ≈ 0.707 · |Avmid|.',
  },
  {
    id: 'acq2',
    prompt: '2. Why does the single-stage CE amplifier fail to drive low-impedance loads (small RL) effectively?',
    options: [
      { id: 'a', label: 'Output resistance Ro ≈ RC is relatively high, so small RL lowers effective load RC ∥ RL and reduces gain' },
      { id: 'b', label: 'Input coupling cap CC1 shorts RL to ground' },
      { id: 'c', label: 'Transistor β drops to 1 at low RL' },
    ],
    correctId: 'a',
    explanation: 'Because Ro ≈ RC (several kΩ), connecting a small RL forms a severe load divider and collapses |Av| = gm·(RC ∥ RL).',
  },
  {
    id: 'acq3',
    prompt: '3. In a 2-stage RC-coupled amplifier, what loads Collector 1 at midband frequencies?',
    options: [
      { id: 'a', label: 'Only RC1' },
      { id: 'b', label: 'RC1 in parallel with Stage 2’s input resistance Ri2 (R\'L1 = RC1 ∥ Ri2)' },
      { id: 'c', label: 'Only CC2' },
    ],
    correctId: 'b',
    explanation: 'Since coupling capacitor CC2 acts as a short at midband, Stage 2’s input resistance Ri2 shunts RC1 directly.',
  },
];

const fmtFreq = (hz: number) =>
  hz >= 1e6
    ? `${(hz / 1e6).toFixed(2)} MHz`
    : hz >= 1e3
    ? `${(hz / 1e3).toFixed(1)} kHz`
    : `${hz.toFixed(1)} Hz`;

export const Topic5AcFreqLab: React.FC<Topic5AcFreqLabProps> = ({
  icqMa,
  setIcqMa,
  rcKohm,
  setRcKohm,
  rlKohm,
  setRlKohm,
  cc1Uf,
  setCc1Uf,
  cc2Uf,
  setCc2Uf,
  ceUf,
  setCeUf,
  reKohm,
  setReKohm,
  beta,
  setBeta,
  vinMv,
  setVinMv,
  freqLog,
  setFreqLog,
  ceBypassed,
  setCeBypassed,
  lab,
  onResetDefaults,
}) => {
  const [showSteps, setShowSteps] = useState<boolean>(false);
  const [guidedMode, setGuidedMode] = useState<boolean>(true);
  const [activeExpIdx, setActiveExpIdx] = useState<number>(0);
  const [expAnswers, setExpAnswers] = useState<Record<string, string>>({});

  // Curve comparison snapshot (Experiment 6)
  const [savedSnapshot, setSavedSnapshot] = useState<{
    label: string;
    bodePath: string;
    avDb: number;
    fLHz: number;
    fHHz: number;
  } | null>(null);

  // Optional 2-stage interstage loading extension
  const [showTwoStage, setShowTwoStage] = useState<boolean>(false);
  const [stage2RiKohm, setStage2RiKohm] = useState<number>(1.65);

  const [observationNote, setObservationNote] = useState<string>(() => {
    try {
      return localStorage.getItem('eca-t15-ac-obs') ?? '';
    } catch {
      return '';
    }
  });
  const [conclusionNote, setConclusionNote] = useState<string>(() => {
    try {
      return localStorage.getItem('eca-t15-ac-conc') ?? '';
    } catch {
      return '';
    }
  });
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  const applyAcExperiment = (expId: string) => {
    if (expId === 'ac-exp-cc1') {
      setCc1Uf(0.47);
    } else if (expId === 'ac-exp-cc2') {
      setCc2Uf(0.22);
    } else if (expId === 'ac-exp-ce') {
      setCeBypassed(true);
      setCeUf(10);
    } else if (expId === 'ac-exp-rl') {
      setRlKohm(1.0);
    } else if (expId === 'ac-exp-beta') {
      setBeta(250);
    } else if (expId === 'ac-exp-compare') {
      if (!savedSnapshot) {
        setSavedSnapshot({
          label: `Baseline (RC=${rcKohm.toFixed(1)}kΩ, |Av|=${lab.avDb.toFixed(1)}dB)`,
          bodePath: lab.bodePath,
          avDb: lab.avDb,
          fLHz: lab.fLHz,
          fHHz: lab.fHHz,
        });
      }
      setRcKohm(8.2);
    }
  };

  // Optional 2-stage interstage loading math
  const twoStage = useMemo(() => {
    const av1Open = lab.gmMaPerV * rcKohm;
    const rl1Loaded = (rcKohm * stage2RiKohm) / (rcKohm + stage2RiKohm);
    const av1Loaded = ceBypassed
      ? lab.gmMaPerV * rl1Loaded
      : (lab.gmMaPerV * rl1Loaded) / (1 + lab.gmMaPerV * reKohm);
    const av2 = lab.gmMaPerV * lab.rlEffKohm; // Stage 2 driving RL
    const avTotal = av1Loaded * av2;
    const loadingLossPct = av1Open > 0 ? Math.max(0, (1 - av1Loaded / av1Open) * 100) : 0;
    return { av1Open, rl1Loaded, av1Loaded, av2, avTotal, loadingLossPct };
  }, [lab.gmMaPerV, lab.rlEffKohm, rcKohm, stage2RiKohm, ceBypassed, reKohm]);

  // Live Vin vs Vo waveform SVG paths at selected frequency
  const wavePaths = useMemo(() => {
    const w = 220;
    const cy = 54;
    const inAmpPx = Math.min(18, Math.max(4, (vinMv / 50) * 14));
    const maxOutPx = 38;
    const outScale = Math.min(maxOutPx, (lab.voPeakMv / 1000) * 8 + inAmpPx * Math.min(3.5, Math.max(0.2, lab.currentAvMag / 25)));
    const inPts: string[] = [];
    const outPts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const frac = i / 80;
      const x = 16 + frac * w;
      const angle = frac * Math.PI * 4;
      const yIn = cy - Math.sin(angle) * inAmpPx;
      const rawOut = Math.sin(angle) * outScale; // 180° inverted (+sin goes down on SVG)
      const clippedOut = lab.isClipped ? Math.max(-34, Math.min(34, rawOut)) : rawOut;
      const yOut = cy + clippedOut;
      inPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yIn.toFixed(1)}`);
      outPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yOut.toFixed(1)}`);
    }
    return { inPath: inPts.join(' '), outPath: outPts.join(' ') };
  }, [vinMv, lab.voPeakMv, lab.currentAvMag, lab.isClipped]);

  const activeExp = AC_EXPERIMENTS[activeExpIdx] ?? AC_EXPERIMENTS[0];
  const quizScore = AC_QUIZ_QUESTIONS.filter((q) => quizAnswers[q.id] === q.correctId).length;

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
        <div className="text-xs font-mono font-bold text-slate-700">
          AC FREQUENCY RESPONSE &amp; INTERSTAGE LOADING BENCH
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setSavedSnapshot((prev) =>
                prev
                  ? null
                  : {
                      label: `Curve A (|Av|=${lab.avDb.toFixed(1)}dB, fL=${fmtFreq(lab.fLHz)}, fH=${fmtFreq(lab.fHHz)})`,
                      bodePath: lab.bodePath,
                      avDb: lab.avDb,
                      fLHz: lab.fLHz,
                      fHHz: lab.fHHz,
                    }
              )
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              savedSnapshot
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {savedSnapshot ? 'Clear Saved Curve A' : 'Save Curve A to Compare'}
          </button>

          <button
            type="button"
            onClick={() => setShowSteps((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showSteps
                ? 'bg-indigo-50 border-indigo-300 text-indigo-900'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            {showSteps ? 'Hide Calculation Steps' : 'Show Calculation Steps'}
          </button>

          <button
            type="button"
            onClick={() => setGuidedMode((g) => !g)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              guidedMode
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            Guided Experiments ({guidedMode ? 'On' : 'Off'})
          </button>

          <button
            type="button"
            onClick={() => {
              onResetDefaults();
              setSavedSnapshot(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Default
          </button>
        </div>
      </div>

      {/* Live AC KPI Readout Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-6 gap-2.5">
        <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 px-3 py-2.5">
          <div className="text-[10px] font-mono font-bold text-indigo-700 uppercase">
            Midband Gain <MathFormula formula="|Avmid|" className="normal-case text-indigo-700" />
          </div>
          <div className="mt-0.5 text-base font-bold font-mono text-indigo-950 tabular-nums">
            {lab.avMag.toFixed(1)} V/V
          </div>
          <div className="text-[11px] font-mono text-indigo-700 tabular-nums">
            {lab.avDb.toFixed(1)} dB · 180° Inv.
          </div>
        </div>

        <div className="rounded-xl bg-violet-50/60 border border-violet-200 px-3 py-2.5">
          <div className="text-[10px] font-mono font-bold text-violet-800 uppercase">
            Gain at f = {fmtFreq(lab.currentFreqHz)}
          </div>
          <div className="mt-0.5 text-base font-bold font-mono text-violet-950 tabular-nums">
            {lab.currentAvMag.toFixed(1)} V/V
          </div>
          <div className="text-[11px] font-mono text-violet-700 tabular-nums">
            {lab.currentAvDb.toFixed(1)} dB · Vo={lab.voPeakMv >= 1000 ? `${(lab.voPeakMv / 1000).toFixed(2)}V` : `${lab.voPeakMv.toFixed(0)}mV`}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5">
          <div className="text-[10px] font-mono font-bold text-slate-500 uppercase">
            Hybrid-π (<MathFormula formula="gm, rπ" className="normal-case text-slate-600" />)
          </div>
          <div className="mt-0.5 text-base font-bold font-mono text-slate-900 tabular-nums">
            {lab.gmMaPerV.toFixed(1)} mA/V
          </div>
          <div className="text-[11px] font-mono text-slate-600 tabular-nums">
            <MathFormula formula="rπ" /> = {lab.rpiKohm.toFixed(2)} kΩ
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5">
          <div className="text-[10px] font-mono font-bold text-slate-500 uppercase">
            Impedances (<MathFormula formula="Ri, Ro" className="normal-case text-slate-600" />)
          </div>
          <div className="mt-0.5 text-base font-bold font-mono text-slate-900 tabular-nums">
            <MathFormula formula="Ri" /> = {lab.riKohm.toFixed(2)} kΩ
          </div>
          <div className="text-[11px] font-mono text-slate-600 tabular-nums">
            <MathFormula formula="Ro" /> ≈ {lab.roKohm.toFixed(1)} kΩ
          </div>
        </div>

        <div className="rounded-xl bg-sky-50/60 border border-sky-200 px-3 py-2.5">
          <div className="text-[10px] font-mono font-bold text-sky-800 uppercase">
            Lower Cutoff <MathFormula formula="fL" className="normal-case text-sky-800" />
          </div>
          <div className="mt-0.5 text-base font-bold font-mono text-sky-950 tabular-nums">
            {fmtFreq(lab.fLHz)}
          </div>
          <div className="text-[11px] font-mono text-sky-700 tabular-nums">
            <MathFormula formula="CC1, CC2, CE" className="text-sky-700" />
          </div>
        </div>

        <div className="rounded-xl bg-amber-50/60 border border-amber-200 px-3 py-2.5">
          <div className="text-[10px] font-mono font-bold text-amber-800 uppercase">
            Upper Cutoff <MathFormula formula="fH" className="normal-case text-amber-800" /> &amp; BW
          </div>
          <div className="mt-0.5 text-base font-bold font-mono text-amber-950 tabular-nums">
            {fmtFreq(lab.fHHz)}
          </div>
          <div className="text-[11px] font-mono text-amber-800 tabular-nums">
            BW = {fmtFreq(lab.bwHz)}
          </div>
        </div>
      </div>

      {/* Desktop Two-Column Split: Circuit + Bode Plot on Left (7 cols), Parameter Controls on Right (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Interactive RC-Coupled Circuit + Bode Plot + Waveform */}
        <div className="xl:col-span-7 space-y-4">
          {/* Properly Labelled RC-Coupled Common-Emitter Schematic */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800">
                RC-COUPLED COMMON-EMITTER AMPLIFIER CIRCUIT
              </span>
              <span className="font-mono text-slate-600 tabular-nums">
                <MathFormula formula="Ri" />={lab.riKohm.toFixed(2)}kΩ · <MathFormula formula="Ro" />={lab.roKohm.toFixed(1)}kΩ · <MathFormula formula="RL" />={rlKohm.toFixed(1)}kΩ
              </span>
            </div>

            <svg
              viewBox="0 0 560 264"
              className="w-full h-auto block mx-auto"
              role="img"
              aria-label="Interactive RC-coupled Common-Emitter BJT amplifier schematic identifying CC1, CC2, CE, RC, RE, R1, R2, Ri, Ro, and RL"
            >
              <rect x="0" y="0" width="560" height="264" rx="8" fill="#ffffff" />

              {/* +VCC & GND rails */}
              <line x1="150" y1="24" x2="365" y2="24" stroke="#b91c1c" strokeWidth="2.4" />
              <text x="258" y="15" textAnchor="middle" fill="#991b1b" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                +VCC = 12.0 V
              </text>
              <line x1="34" y1="240" x2="520" y2="240" stroke="#1e293b" strokeWidth="2.4" />
              <text x="276" y="255" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                GROUND (0 V)
              </text>

              {/* AC Source Vin & RS */}
              <circle cx="48" cy="176" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
              <path d="M 40 176 Q 44 169 48 176 T 56 176" fill="none" stroke="#4f46e5" strokeWidth="1.8" />
              <line x1="48" y1="191" x2="48" y2="240" stroke="#1e293b" strokeWidth="2" />
              <line x1="48" y1="161" x2="48" y2="128" stroke="#1e293b" strokeWidth="2" />
              <line x1="48" y1="128" x2="62" y2="128" stroke="#1e293b" strokeWidth="2" />
              <rect x="62" y="120" width="32" height="16" rx="3" fill="#f8fafc" stroke="#475569" strokeWidth="1.8" />
              <text x="78" y="113" textAnchor="middle" fill="#334155" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                RS=600Ω
              </text>
              <text x="48" y="216" textAnchor="middle" fill="#312e81" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {vinMv}mV
              </text>

              {/* CC1 */}
              <line x1="94" y1="128" x2="112" y2="128" stroke="#1e293b" strokeWidth="2" />
              <line x1="112" y1="115" x2="112" y2="141" stroke="#0284c7" strokeWidth="3.2" />
              <line x1="122" y1="115" x2="122" y2="141" stroke="#0284c7" strokeWidth="3.2" />
              <line x1="122" y1="128" x2="180" y2="128" stroke="#1e293b" strokeWidth="2" />
              <text x="117" y="106" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                CC1={cc1Uf.toFixed(1)}µF
              </text>

              {/* Ri Indicator */}
              <line x1="145" y1="152" x2="162" y2="152" stroke="#4f46e5" strokeWidth="1.8" />
              <polygon points="160,148 168,152 160,156" fill="#4f46e5" />
              <text x="143" y="166" textAnchor="middle" fill="#312e81" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Ri={lab.riKohm.toFixed(2)}kΩ
              </text>

              {/* Voltage Divider R1 & R2 */}
              <line x1="180" y1="24" x2="180" y2="50" stroke="#1e293b" strokeWidth="2" />
              <rect x="171" y="50" width="18" height="42" rx="3" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
              <line x1="180" y1="92" x2="180" y2="128" stroke="#1e293b" strokeWidth="2" />
              <text x="165" y="74" textAnchor="end" fill="#92400e" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                R1=47k
              </text>

              <line x1="180" y1="128" x2="180" y2="156" stroke="#1e293b" strokeWidth="2" />
              <rect x="171" y="156" width="18" height="42" rx="3" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
              <line x1="180" y1="198" x2="180" y2="240" stroke="#1e293b" strokeWidth="2" />
              <text x="165" y="180" textAnchor="end" fill="#92400e" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                R2=10k
              </text>
              <circle cx="180" cy="128" r="3.6" fill="#1e293b" />
              <line x1="180" y1="128" x2="262" y2="128" stroke="#1e293b" strokeWidth="2" />

              {/* Collector Resistor RC */}
              <line x1="286" y1="24" x2="286" y2="42" stroke="#1e293b" strokeWidth="2" />
              <rect x="277" y="42" width="18" height="42" rx="3" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
              <line x1="286" y1="84" x2="286" y2="112" stroke="#1e293b" strokeWidth="2" />
              <text x="303" y="62" textAnchor="start" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                RC={rcKohm.toFixed(1)}kΩ
              </text>

              {/* NPN Transistor Q1 */}
              <circle cx="276" cy="128" r="21" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
              <line x1="268" y1="116" x2="268" y2="140" stroke="#1e293b" strokeWidth="2.8" />
              <line x1="256" y1="128" x2="268" y2="128" stroke="#1e293b" strokeWidth="2" />
              <line x1="268" y1="122" x2="286" y2="112" stroke="#1e293b" strokeWidth="2" />
              <line x1="268" y1="134" x2="286" y2="146" stroke="#1e293b" strokeWidth="2" />
              <polygon points="280,146 286,146 283,139" fill="#1e293b" />
              <text x="242" y="106" textAnchor="middle" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Q1 (β={beta})
              </text>

              {/* Emitter RE & Bypass CE */}
              <line x1="286" y1="146" x2="286" y2="168" stroke="#1e293b" strokeWidth="2" />
              <circle cx="286" cy="160" r="3.6" fill="#059669" />
              <rect x="277" y="168" width="18" height="42" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
              <line x1="286" y1="210" x2="286" y2="240" stroke="#1e293b" strokeWidth="2" />
              <text x="268" y="192" textAnchor="end" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                RE={reKohm.toFixed(1)}kΩ
              </text>

              <line x1="286" y1="160" x2="352" y2="160" stroke={ceBypassed ? '#059669' : '#cbd5e1'} strokeWidth="2" strokeDasharray={ceBypassed ? undefined : '4 3'} />
              <line x1="352" y1="160" x2="352" y2="184" stroke={ceBypassed ? '#059669' : '#cbd5e1'} strokeWidth="2" strokeDasharray={ceBypassed ? undefined : '4 3'} />
              <line x1="340" y1="184" x2="364" y2="184" stroke={ceBypassed ? '#059669' : '#cbd5e1'} strokeWidth="3.2" />
              <line x1="340" y1="193" x2="364" y2="193" stroke={ceBypassed ? '#059669' : '#cbd5e1'} strokeWidth="3.2" />
              <line x1="352" y1="193" x2="352" y2="240" stroke={ceBypassed ? '#059669' : '#cbd5e1'} strokeWidth="2" strokeDasharray={ceBypassed ? undefined : '4 3'} />
              <text x="372" y="192" textAnchor="start" fill={ceBypassed ? '#047857' : '#94a3b8'} fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {ceBypassed ? `CE=${ceUf.toFixed(0)}µF` : 'CE OPEN'}
              </text>

              {/* Collector Output -> Ro -> CC2 -> RL */}
              <circle cx="286" cy="98" r="3.6" fill="#059669" />
              <line x1="286" y1="98" x2="394" y2="98" stroke="#1e293b" strokeWidth="2" />
              <line x1="358" y1="120" x2="340" y2="120" stroke="#047857" strokeWidth="1.8" />
              <polygon points="342,116 334,120 342,124" fill="#047857" />
              <text x="348" y="135" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Ro={lab.roKohm.toFixed(1)}kΩ
              </text>

              <line x1="394" y1="85" x2="394" y2="111" stroke="#0284c7" strokeWidth="3.2" />
              <line x1="404" y1="85" x2="404" y2="111" stroke="#0284c7" strokeWidth="3.2" />
              <line x1="404" y1="98" x2="466" y2="98" stroke="#1e293b" strokeWidth="2" />
              <text x="399" y="76" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                CC2={cc2Uf.toFixed(1)}µF
              </text>

              {/* Load RL & Output vo */}
              <circle cx="466" cy="98" r="3.6" fill="#1e293b" />
              <line x1="466" y1="98" x2="466" y2="134" stroke="#1e293b" strokeWidth="2" />
              <rect x="457" y="134" width="18" height="44" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
              <line x1="466" y1="178" x2="466" y2="240" stroke="#1e293b" strokeWidth="2" />
              <text x="482" y="160" textAnchor="start" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                RL={rlKohm.toFixed(1)}kΩ
              </text>

              <line x1="466" y1="98" x2="508" y2="98" stroke="#4f46e5" strokeWidth="2" />
              <circle cx="512" cy="98" r="4" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
              <text x="514" y="86" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                vo
              </text>
            </svg>
          </div>

          {/* Live 3-Region Bode Frequency Response Plot */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-600" />
                LOGARITHMIC FREQUENCY RESPONSE (1 Hz TO 10 MHz)
              </span>
              <span className="font-mono text-indigo-700 font-semibold tabular-nums">
                BW = {fmtFreq(lab.bwHz)}
              </span>
            </div>

            <svg
              viewBox="0 0 600 226"
              className="w-full h-auto block mx-auto"
              role="img"
              aria-label="Live Bode plot showing Low-Frequency region, Midband region, High-Frequency region, -3 dB cutoff markers fL and fH, and live test frequency cursor"
            >
              <rect x="0" y="0" width="600" height="226" rx="8" fill="#ffffff" />

              {/* Three Region Shading */}
              <rect x="54" y="24" width={Math.max(0, lab.fLX - 54)} height="154" fill="#e0f2fe" opacity="0.45" />
              <rect x={lab.fLX} y="24" width={Math.max(4, lab.fHX - lab.fLX)} height="154" fill="#eef2ff" opacity="0.7" />
              <rect x={lab.fHX} y="24" width={Math.max(0, 578 - lab.fHX)} height="154" fill="#fef3c7" opacity="0.45" />

              {/* Region Labels at top */}
              <text x={(54 + lab.fLX) / 2} y="36" textAnchor="middle" fill="#0369a1" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                1. LOW FREQ
              </text>
              <text x={(lab.fLX + lab.fHX) / 2} y="36" textAnchor="middle" fill="#312e81" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                2. MIDBAND ({lab.avDb.toFixed(1)} dB)
              </text>
              <text x={(lab.fHX + 578) / 2} y="36" textAnchor="middle" fill="#b45309" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                3. HIGH FREQ
              </text>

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
              <text x="574" y={lab.minus3Y - 4} textAnchor="end" fill="#dc2626" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                −3 dB ({(lab.avDb - 3).toFixed(1)} dB)
              </text>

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

              {/* Saved Curve A Overlay (when comparing) */}
              {savedSnapshot && (
                <path
                  d={savedSnapshot.bodePath}
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="2.2"
                  strokeDasharray="6 4"
                />
              )}

              {/* Live Bode Magnitude Curve */}
              <path d={lab.bodePath} fill="none" stroke="#4f46e5" strokeWidth="3.2" strokeLinejoin="round" />

              {/* -3 dB Drop lines & Dots */}
              <line x1={lab.fLX} y1={lab.minus3Y} x2={lab.fLX} y2="178" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="3 3" />
              <line x1={lab.fHX} y1={lab.minus3Y} x2={lab.fHX} y2="178" stroke="#d97706" strokeWidth="1.4" strokeDasharray="3 3" />
              <circle cx={lab.fLX} cy={lab.minus3Y} r="4.5" fill="#0284c7" />
              <circle cx={lab.fHX} cy={lab.minus3Y} r="4.5" fill="#d97706" />

              <text x={lab.fLX + 6} y="168" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('fL', 9.5)}={fmtFreq(lab.fLHz)}
              </text>
              <text x={lab.fHX - 6} y="168" textAnchor="end" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('fH', 9.5)}={fmtFreq(lab.fHHz)}
              </text>

              {/* Live Frequency Sweep Cursor */}
              <line x1={lab.fCursorX} y1="24" x2={lab.fCursorX} y2="178" stroke="#7c3aed" strokeWidth="1.3" strokeDasharray="2 2" />
              <circle cx={lab.fCursorX} cy={lab.fCursorY} r="5.5" fill="#7c3aed" stroke="#ffffff" strokeWidth="1.8" />

              <text x="578" y="216" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                Frequency f (Logarithmic Scale) →
              </text>
            </svg>

            {savedSnapshot && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-[11px] font-mono text-amber-900">
                Comparing Live Blue Curve against Dashed Amber <strong>{savedSnapshot.label}</strong>
              </div>
            )}

            {/* Live Vin vs Vo Scope Strip */}
            <div className="rounded-lg bg-white border border-slate-200 p-2.5 flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 text-xs space-y-1">
                <div className="font-mono font-bold text-slate-800">
                  LIVE WAVEFORM AT f = {fmtFreq(lab.currentFreqHz)}
                </div>
                <p className="text-slate-600 leading-snug">
                  Input <MathFormula formula="Vin" /> = {vinMv} mV → Output <MathFormula formula="Vo" /> ={' '}
                  <strong>{lab.voPeakMv >= 1000 ? `${(lab.voPeakMv / 1000).toFixed(2)} V` : `${lab.voPeakMv.toFixed(0)} mV`}</strong>{' '}
                  (180° out of phase{lab.isClipped ? ' — CLIPPING! Reduce Vin or RC' : ''}).
                </p>
              </div>
              <svg viewBox="0 0 250 108" className="w-full sm:w-56 h-20 shrink-0 bg-slate-50 rounded border border-slate-200">
                <line x1="16" y1="54" x2="236" y2="54" stroke="#cbd5e1" strokeWidth="1" />
                <path d={wavePaths.inPath} fill="none" stroke="#0284c7" strokeWidth="1.8" />
                <path d={wavePaths.outPath} fill="none" stroke={lab.isClipped ? '#dc2626' : '#4f46e5'} strokeWidth="2.2" />
                <text x="16" y="14" fill="#0284c7" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Vin (blue)</text>
                <text x="86" y="14" fill={lab.isClipped ? '#dc2626' : '#4f46e5'} fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Vo 180° inv. ({lab.isClipped ? 'CLIPPED' : 'linear'})</text>
              </svg>
            </div>
          </div>
        </div>

        {/* Right: All Required AC Parameter Controls */}
        <div className="xl:col-span-5 rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-200/60">
            <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
              AC CIRCUIT &amp; SWEEP PARAMETERS
            </div>

            <button
              type="button"
              onClick={() => setCeBypassed((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

          <div className="space-y-3">
            {/* 1. Input Frequency (Logarithmic Sweep) */}
            <div className="rounded-lg bg-white border border-violet-200 p-2.5">
              <div className="flex justify-between text-xs font-semibold text-violet-950 mb-1">
                <label htmlFor="t15-freq">Input Frequency <MathFormula formula="f" /> (Log Sweep)</label>
                <span className="font-mono font-bold text-violet-700 tabular-nums">{fmtFreq(lab.currentFreqHz)}</span>
              </div>
              <input id="t15-freq" type="range" min={0} max={7} step={0.05} value={freqLog} onChange={(e) => setFreqLog(parseFloat(e.target.value))} className="w-full accent-violet-600" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t15-cc1">Input Cap <MathFormula formula="CC1" /></label>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{cc1Uf.toFixed(2)} µF</span>
                </div>
                <input id="t15-cc1" type="range" min={0.1} max={47} step={0.1} value={cc1Uf} onChange={(e) => setCc1Uf(parseFloat(e.target.value))} className="w-full accent-sky-600" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t15-cc2">Output Cap <MathFormula formula="CC2" /></label>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">{cc2Uf.toFixed(2)} µF</span>
                </div>
                <input id="t15-cc2" type="range" min={0.1} max={47} step={0.1} value={cc2Uf} onChange={(e) => setCc2Uf(parseFloat(e.target.value))} className="w-full accent-sky-600" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t15-ce">Bypass Cap <MathFormula formula="CE" /></label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{ceUf.toFixed(0)} µF</span>
                </div>
                <input id="t15-ce" type="range" min={1} max={470} step={1} value={ceUf} onChange={(e) => setCeUf(parseFloat(e.target.value))} disabled={!ceBypassed} className="w-full accent-emerald-600 disabled:opacity-40" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t15-icq">DC Bias Current <MathFormula formula="IC" /></label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">{icqMa.toFixed(1)} mA</span>
                </div>
                <input id="t15-icq" type="range" min={0.5} max={4.0} step={0.1} value={icqMa} onChange={(e) => setIcqMa(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t15-rc">Collector Resistor <MathFormula formula="RC" /></label>
                  <span className="font-mono font-bold text-slate-800 tabular-nums">{rcKohm.toFixed(1)} kΩ</span>
                </div>
                <input id="t15-rc" type="range" min={1.0} max={10.0} step={0.1} value={rcKohm} onChange={(e) => setRcKohm(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t15-re">Emitter Resistor <MathFormula formula="RE" /></label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{reKohm.toFixed(1)} kΩ</span>
                </div>
                <input id="t15-re" type="range" min={0.2} max={4.7} step={0.1} value={reKohm} onChange={(e) => setReKohm(parseFloat(e.target.value))} className="w-full accent-emerald-600" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t15-rl">External Load <MathFormula formula="RL" /></label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">{rlKohm.toFixed(1)} kΩ</span>
                </div>
                <input id="t15-rl" type="range" min={1.0} max={20.0} step={0.5} value={rlKohm} onChange={(e) => setRlKohm(parseFloat(e.target.value))} className="w-full accent-emerald-600" />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t15-beta">Transistor Gain <MathFormula formula="β" /></label>
                  <span className="font-mono font-bold text-slate-800 tabular-nums">{beta}</span>
                </div>
                <input id="t15-beta" type="range" min={50} max={300} step={5} value={beta} onChange={(e) => setBeta(parseInt(e.target.value, 10))} className="w-full accent-slate-700" />
              </div>

              <div className="sm:col-span-2">
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t15-vin">Input Signal Amplitude <MathFormula formula="Vin" /></label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">{vinMv} mV (peak)</span>
                </div>
                <input id="t15-vin" type="range" min={5} max={100} step={5} value={vinMv} onChange={(e) => setVinMv(parseInt(e.target.value, 10))} className="w-full accent-indigo-600" />
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-white border border-slate-200 p-2.5 text-xs text-slate-700 leading-relaxed">
            <strong>Theory vs. Practical Behavior:</strong> Midband equations treat <MathFormula formula="CC1, CC2, CE" /> as ideal shorts and <MathFormula formula="Cπ, Cµ" /> as opens. The Bode plot above evaluates the full pole/zero transfer function across all frequencies.
          </div>
        </div>
      </div>

      {/* Show Calculation Steps */}
      {showSteps && (
        <div className="rounded-xl border border-indigo-200 bg-white p-4 space-y-3">
          <div className="text-xs font-mono font-bold text-indigo-900 uppercase">
            Step-by-Step AC Frequency Response Calculation
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono text-slate-800">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
              <div className="font-sans font-bold text-slate-900">1. Hybrid-π &amp; Midband Gain</div>
              <div>gm = IC / VT = {icqMa.toFixed(1)} mA / 26 mV = <strong>{lab.gmMaPerV.toFixed(1)} mA/V</strong></div>
              <div>rπ = β / gm = {beta} / {lab.gmMaPerV.toFixed(1)} = <strong>{lab.rpiKohm.toFixed(2)} kΩ</strong></div>
              <div>Ri = RB ∥ {ceBypassed ? 'rπ' : '[rπ+(β+1)RE]'} = <strong>{lab.riKohm.toFixed(2)} kΩ</strong></div>
              <div>R&apos;L = RC ∥ RL = <strong>{lab.rlEffKohm.toFixed(2)} kΩ</strong> → |Avmid| = <strong>{lab.avMag.toFixed(1)} V/V</strong> ({lab.avDb.toFixed(1)} dB)</div>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
              <div className="font-sans font-bold text-slate-900">2. Low-Frequency Poles (fL)</div>
              <div>fLi = 1/[2π(RS+Ri)CC1] = <strong>{fmtFreq(lab.fLiHz)}</strong></div>
              <div>fLo = 1/[2π(RC+RL)CC2] = <strong>{fmtFreq(lab.fLoHz)}</strong></div>
              <div>fLE (due to CE) = <strong>{ceBypassed ? fmtFreq(lab.fLeHz) : 'Unbypassed'}</strong></div>
              <div>Exact −3 dB lower cutoff: fL = <strong>{fmtFreq(lab.fLHz)}</strong></div>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
              <div className="font-sans font-bold text-slate-900">3. High-Frequency Poles (fH) &amp; BW</div>
              <div>CM,in = Cµ(1 + |Avmid|) = <strong>{lab.cMillerPf.toFixed(1)} pF</strong></div>
              <div>fHi = 1/[2π(RS∥Ri)(Cπ+CM,in)] = <strong>{fmtFreq(lab.fHiHz)}</strong></div>
              <div>fHo = 1/[2π(RC∥RL)(Cµ+Cstray)] = <strong>{fmtFreq(lab.fHoHz)}</strong></div>
              <div>Exact −3 dB fH = <strong>{fmtFreq(lab.fHHz)}</strong> · BW = <strong>{fmtFreq(lab.bwHz)}</strong></div>
            </div>
          </div>
        </div>
      )}

      {/* E. Optional 2-Stage Interstage Loading Extension */}
      <div className="rounded-xl border border-indigo-200 bg-indigo-50/25 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-mono font-bold text-indigo-900 uppercase">
              Optional Extension: Two-Stage RC-Coupled Interstage Loading
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              See how connecting a second stage&apos;s input resistance <MathFormula formula="Ri2" /> loads Stage 1&apos;s collector (<MathFormula formula="R'L1 = RC1 ∥ Ri2" />).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowTwoStage((v) => !v)}
            className="px-3 py-1.5 rounded-lg bg-[#1e3a5f] hover:bg-[#142944] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showTwoStage ? 'Hide 2-Stage Cascade' : 'Explore 2-Stage Interstage Loading'}
          </button>
        </div>

        {showTwoStage && (
          <div className="rounded-lg bg-white border border-indigo-200 p-3.5 space-y-3">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-7">
                <svg viewBox="0 0 460 112" className="w-full h-auto block" role="img" aria-label="Two-stage RC-coupled cascade showing Stage 1 loaded by Stage 2 input resistance Ri2">
                  <rect x="0" y="0" width="460" height="112" rx="6" fill="#f8fafc" />
                  <rect x="14" y="24" width="124" height="64" rx="6" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
                  <text x="76" y="46" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">STAGE 1 (CE)</text>
                  <text x="76" y="62" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">RC1={rcKohm.toFixed(1)}kΩ</text>
                  <text x="76" y="76" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">R&apos;L1={twoStage.rl1Loaded.toFixed(2)}kΩ</text>

                  <line x1="138" y1="56" x2="174" y2="56" stroke="#1e293b" strokeWidth="2" />
                  <line x1="174" y1="44" x2="174" y2="68" stroke="#0284c7" strokeWidth="3" />
                  <line x1="183" y1="44" x2="183" y2="68" stroke="#0284c7" strokeWidth="3" />
                  <line x1="183" y1="56" x2="218" y2="56" stroke="#1e293b" strokeWidth="2" />
                  <text x="178" y="36" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">CC2</text>

                  <rect x="218" y="24" width="144" height="64" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
                  <text x="290" y="46" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">STAGE 2 (CE)</text>
                  <text x="290" y="62" textAnchor="middle" fill="#047857" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">Loads Stg 1 w/ Ri2={stage2RiKohm.toFixed(2)}kΩ</text>
                  <text x="290" y="76" textAnchor="middle" fill="#047857" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">|Av2|={twoStage.av2.toFixed(1)} V/V</text>

                  <line x1="362" y1="56" x2="404" y2="56" stroke="#1e293b" strokeWidth="2" />
                  <rect x="404" y="34" width="44" height="44" rx="5" fill="#ffffff" stroke="#059669" strokeWidth="1.8" />
                  <text x="426" y="60" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">RL</text>
                </svg>
              </div>

              <div className="lg:col-span-5 space-y-2.5 text-xs">
                <div>
                  <div className="flex justify-between font-medium text-slate-700 mb-1">
                    <label htmlFor="t15-ri2">Stage 2 Input Resistance <MathFormula formula="Ri2" /></label>
                    <span className="font-mono font-bold text-emerald-700 tabular-nums">{stage2RiKohm.toFixed(2)} kΩ</span>
                  </div>
                  <input id="t15-ri2" type="range" min={0.5} max={10} step={0.1} value={stage2RiKohm} onChange={(e) => setStage2RiKohm(parseFloat(e.target.value))} className="w-full accent-emerald-600" />
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono">
                  <div className="rounded bg-slate-50 border border-slate-200 p-2">
                    <div className="text-[10px] text-slate-500">Unloaded |Av1|</div>
                    <div className="font-bold text-slate-900">{twoStage.av1Open.toFixed(1)} V/V</div>
                  </div>
                  <div className="rounded bg-rose-50 border border-rose-200 p-2">
                    <div className="text-[10px] text-rose-700">Loaded |Av1| (−{twoStage.loadingLossPct.toFixed(0)}%)</div>
                    <div className="font-bold text-rose-900">{twoStage.av1Loaded.toFixed(1)} V/V</div>
                  </div>
                  <div className="col-span-2 rounded bg-emerald-50 border border-emerald-200 p-2 flex justify-between items-center">
                    <span className="text-emerald-900 font-semibold">Overall 2-Stage Gain (+ in-phase):</span>
                    <span className="font-bold text-emerald-950">{twoStage.avTotal.toFixed(0)} V/V ({(20 * Math.log10(Math.max(1, twoStage.avTotal))).toFixed(1)} dB)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 6 Interactive AC Guided Experiments */}
      {guidedMode && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono font-bold text-emerald-900 inline-flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-emerald-700" />
              GUIDED AC FREQUENCY EXPERIMENTS
            </div>
            <div className="flex flex-wrap gap-1.5">
              {AC_EXPERIMENTS.map((exp, idx) => (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => setActiveExpIdx(idx)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                    activeExpIdx === idx
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  Exp {exp.number}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-white border border-emerald-200 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900">
                Experiment {activeExp.number}: {activeExp.title}
              </h4>
              <button
                type="button"
                onClick={() => applyAcExperiment(activeExp.id)}
                className="px-3 py-1.5 rounded-lg bg-[#1e3a5f] hover:bg-[#142944] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {activeExp.applyLabel}
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{activeExp.instruction}</p>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="text-xs font-semibold text-slate-900">{activeExp.question}</div>
              <div className="space-y-1.5">
                {activeExp.options.map((opt) => {
                  const chosen = expAnswers[activeExp.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setExpAnswers((prev) => ({ ...prev, [activeExp.id]: opt.id }))}
                      className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                        chosen
                          ? opt.correct
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold'
                            : 'bg-rose-50 border-rose-300 text-rose-950 font-semibold'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {expAnswers[activeExp.id] && (
                <div
                  className={`rounded-lg px-3 py-2 text-xs leading-relaxed ${
                    activeExp.options.find((o) => o.id === expAnswers[activeExp.id])?.correct
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-amber-50 text-amber-900 border border-amber-200'
                  }`}
                >
                  {activeExp.options.find((o) => o.id === expAnswers[activeExp.id])?.feedback}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Student Observations & Conclusion */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5">
          <label htmlFor="ac-obs-note" className="text-xs font-bold text-slate-800 block">
            Student Observations (Frequency Response &amp; Loading)
          </label>
          <textarea
            id="ac-obs-note"
            rows={3}
            value={observationNote}
            onChange={(e) => {
              const v = e.target.value;
              setObservationNote(v);
              try {
                localStorage.setItem('eca-t15-ac-obs', v);
              } catch {
                // ignore storage limits
              }
            }}
            placeholder="Record how fL, fH, midband gain, and bandwidth responded to CC1, CC2, CE, RL, and β..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5">
          <label htmlFor="ac-conc-note" className="text-xs font-bold text-slate-800 block">
            Conclusion (Gain–Bandwidth &amp; Coupling Effects)
          </label>
          <textarea
            id="ac-conc-note"
            rows={3}
            value={conclusionNote}
            onChange={(e) => {
              const v = e.target.value;
              setConclusionNote(v);
              try {
                localStorage.setItem('eca-t15-ac-conc', v);
              } catch {
                // ignore storage limits
              }
            }}
            placeholder="Summarize what governs the low-frequency cutoff, midband gain, Miller-limited upper cutoff, and interstage loading..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Check My Understanding Quiz */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-mono font-bold text-slate-900 inline-flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-indigo-600" />
            CHECK MY UNDERSTANDING — AC FREQUENCY RESPONSE QUIZ
          </div>
          <span className="text-xs font-mono font-semibold text-indigo-800 tabular-nums">
            Score: {quizScore} / {AC_QUIZ_QUESTIONS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {AC_QUIZ_QUESTIONS.map((q) => {
            const picked = quizAnswers[q.id];
            const isCorrect = picked === q.correctId;
            return (
              <div key={q.id} className="rounded-lg bg-white border border-slate-200 p-3 space-y-2">
                <div className="text-xs font-semibold text-slate-900 leading-snug">{q.prompt}</div>
                <div className="space-y-1">
                  {q.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                      className={`w-full text-left px-2.5 py-1.5 rounded border text-[11px] transition-colors cursor-pointer ${
                        picked === opt.id
                          ? opt.id === q.correctId
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold'
                            : 'bg-rose-50 border-rose-300 text-rose-950 font-semibold'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {picked && (
                  <div className={`text-[11px] leading-snug flex items-start gap-1 ${isCorrect ? 'text-emerald-800' : 'text-amber-800'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{q.explanation}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
