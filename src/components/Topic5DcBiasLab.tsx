import React, { useMemo, useState } from 'react';
import {
  Activity,
  Calculator,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { MathFormula, renderSvgNotation } from './MathFormula';

type DcBiasTopology = 'fixed' | 'divider';

interface DcExperimentSpec {
  id: string;
  number: number;
  title: string;
  instruction: string;
  applyLabel: string;
  question: string;
  options: { id: string; label: string; correct: boolean; feedback: string }[];
}

interface DcQuizQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}

const DC_EXPERIMENTS: DcExperimentSpec[] = [
  {
    id: 'exp-rc',
    number: 1,
    title: 'Increase RC and observe the Q-point',
    instruction:
      'Keep VCC, R1/R2 (or RB), and β fixed, then raise Collector Resistance RC (e.g., from 3.3 kΩ to 8.2 kΩ). Watch how the DC load line slope and VCE change.',
    applyLabel: 'Test High RC (8.2 kΩ)',
    question: 'When RC increases while IB and IC remain constant in the active region, how does the Q-point move?',
    options: [
      {
        id: 'a',
        label: 'VCE decreases and the Q-point shifts left toward Saturation',
        correct: true,
        feedback:
          'Correct! Since VCE = VCC − IC·RC − IE·RE, increasing RC raises the voltage drop across RC, reducing VCE and moving the Q-point toward saturation.',
      },
      {
        id: 'b',
        label: 'VCE increases and the Q-point shifts right toward Cut-Off',
        correct: false,
        feedback:
          'Not quite. Larger RC drops more voltage (IC·RC), leaving less voltage VCE across the transistor.',
      },
      {
        id: 'c',
        label: 'Both IC and VCE increase proportionally',
        correct: false,
        feedback:
          'In the active region, IC is set by the base bias circuit, while a steeper load line (smaller VCC/RC intercept) reduces VCE.',
      },
    ],
  },
  {
    id: 'exp-beta',
    number: 2,
    title: 'Increase β and observe collector current',
    instruction:
      'Switch between β = 80 and β = 250 in Fixed Bias, then repeat the exact same β jump in Voltage Divider Bias with RE = 1.0 kΩ.',
    applyLabel: 'Test High β (250)',
    question: 'Which bias circuit keeps IC most stable when transistor β increases from 80 to 250?',
    options: [
      {
        id: 'a',
        label: 'Fixed Bias, because RB holds IB constant',
        correct: false,
        feedback:
          'In Fixed Bias, constant IB means IC = β·IB scales almost directly with β, making the Q-point very unstable.',
      },
      {
        id: 'b',
        label: 'Voltage Divider Bias with RE, because emitter feedback resists changes in IC',
        correct: true,
        feedback:
          'Correct! When (β + 1)RE ≫ RTH, IB drops as β rises so IC ≈ (VTH − VBE) / RE stays nearly independent of β.',
      },
      {
        id: 'c',
        label: 'Both circuits show identical IC sensitivity to β',
        correct: false,
        feedback:
          'Compare the percentage change in IC between the two topologies—Voltage Divider Bias with RE greatly suppresses β drift.',
      },
    ],
  },
  {
    id: 'exp-vcc',
    number: 3,
    title: 'Change VCC and observe the operating point',
    instruction:
      'Vary supply voltage VCC (e.g., from 8 V up to 18 V) while keeping resistors fixed, and watch both the load line intercepts and Q-point move.',
    applyLabel: 'Test Higher VCC (18 V)',
    question: 'What happens to the DC load line when VCC is increased while RC and RE stay fixed?',
    options: [
      {
        id: 'a',
        label: 'Both intercepts (VCC and IC(sat)) increase, shifting the load line outward in parallel',
        correct: true,
        feedback:
          'Correct! The load line slope −1/(RC + RE) stays constant while both the x-intercept (VCC) and y-intercept (VCC/(RC+RE)) scale upward.',
      },
      {
        id: 'b',
        label: 'Only the horizontal VCE intercept changes; IC stays fixed',
        correct: false,
        feedback:
          'Because VTH (or IB in Fixed Bias) also rises with VCC, IC increases along with the vertical saturation intercept.',
      },
      {
        id: 'c',
        label: 'The transistor moves immediately into cut-off',
        correct: false,
        feedback:
          'Increasing VCC provides more forward bias drive, moving the operating point away from cut-off.',
      },
    ],
  },
  {
    id: 'exp-compare',
    number: 4,
    title: 'Compare Fixed Bias and Voltage Divider Bias',
    instruction:
      'Toggle between Fixed Bias (RB = 470 kΩ, RE = 0 kΩ) and Voltage Divider Bias (R1 = 47 kΩ, R2 = 10 kΩ, RE = 1.0 kΩ). Compare VCE, IC, and β sensitivity.',
    applyLabel: 'Reset Comparison Setup',
    question: 'Why is Voltage Divider Bias preferred over Fixed Bias in practical RC-coupled amplifiers?',
    options: [
      {
        id: 'a',
        label: 'It uses fewer resistors and eliminates RE',
        correct: false,
        feedback:
          'Voltage Divider Bias actually uses more resistors (R1, R2, RE) specifically to stabilize the operating point.',
      },
      {
        id: 'b',
        label: 'It sets a stiff base voltage VTH and uses RE feedback to lock the Q-point against β and temperature changes',
        correct: true,
        feedback:
          'Correct! A stiff divider (RTH ≪ (β+1)RE) fixes VB ≈ VTH and stabilizes IE and IC across transistor replacements and temperature drift.',
      },
      {
        id: 'c',
        label: 'It prevents the transistor from ever reaching saturation regardless of RC',
        correct: false,
        feedback:
          'Excessively large RC can still drive even a voltage-divider biased stage into saturation if IC·(RC + RE) approaches VCC.',
      },
    ],
  },
  {
    id: 'exp-re',
    number: 5,
    title: 'Observe the effect of RE on bias stability',
    instruction:
      'In Voltage Divider Bias, reduce RE from 1.0 kΩ toward 0.2 kΩ and then increase RE to 2.2 kΩ. Watch IC, VCE, and the stiffness condition RTH ≤ 0.1(β+1)RE.',
    applyLabel: 'Test Larger RE (2.2 kΩ)',
    question: 'How does increasing emitter resistance RE improve DC bias stability?',
    options: [
      {
        id: 'a',
        label: 'It introduces DC negative feedback: rising IC raises VE, reducing VBE/IB and opposing the current rise',
        correct: true,
        feedback:
          'Correct! Larger RE increases the stabilizing denominator RTH + (β+1)RE, making IC depend primarily on (VTH − VBE)/RE rather than β.',
      },
      {
        id: 'b',
        label: 'It shorts the base directly to ground at DC',
        correct: false,
        feedback:
          'RE sits in the emitter leg, providing series current-voltage negative feedback at DC.',
      },
      {
        id: 'c',
        label: 'It increases IB proportionally when RE increases',
        correct: false,
        feedback:
          'Larger RE raises VE and opposes base current, which decreases IB and IC while stabilizing the Q-point.',
      },
    ],
  },
];

const DC_QUIZ_QUESTIONS: DcQuizQuestion[] = [
  {
    id: 'dcq1',
    prompt: '1. In Voltage Divider Bias, what is the Thévenin voltage VTH looking out from the base into R1 and R2?',
    options: [
      { id: 'a', label: 'VTH = VCC × R1 / (R1 + R2)' },
      { id: 'b', label: 'VTH = VCC × R2 / (R1 + R2)' },
      { id: 'c', label: 'VTH = VCC − I_C·RC' },
    ],
    correctId: 'b',
    explanation: 'R2 is connected from base to ground, so by voltage division VTH = VCC × R2 / (R1 + R2).',
  },
  {
    id: 'dcq2',
    prompt: '2. What condition indicates that a BJT has entered Saturation in DC analysis?',
    options: [
      { id: 'a', label: 'Calculated VCE drops at or below VCE(sat) ≈ 0.2 V (or IC ≥ IC(sat))' },
      { id: 'b', label: 'VTH is less than VBE (0.7 V)' },
      { id: 'c', label: 'VCE equals VCC exactly' },
    ],
    correctId: 'a',
    explanation: 'When calculated IC·(RC + RE) tries to exceed VCC − 0.2 V, the collector-base junction forward biases and VCE clamps near 0.2 V.',
  },
  {
    id: 'dcq3',
    prompt: '3. Why are coupling capacitors (CC1, CC2) and bypass capacitor (CE) omitted from the DC equivalent circuit?',
    options: [
      { id: 'a', label: 'Because capacitive reactance XC = 1/(2πfC) → ∞ at f = 0 Hz, so they act as open circuits' },
      { id: 'b', label: 'Because they act as short circuits at DC' },
      { id: 'c', label: 'Because they only affect β' },
    ],
    correctId: 'a',
    explanation: 'At DC (f = 0 Hz), ideal capacitors have infinite reactance and block steady DC current completely.',
  },
];

export const Topic5DcBiasLab: React.FC = () => {
  const [topology, setTopology] = useState<DcBiasTopology>('divider');
  const [vcc, setVcc] = useState<number>(12.0);
  const [rcKohm, setRcKohm] = useState<number>(4.7);
  const [rbKohm, setRbKohm] = useState<number>(470);
  const [r1Kohm, setR1Kohm] = useState<number>(47.0);
  const [r2Kohm, setR2Kohm] = useState<number>(10.0);
  const [reKohm, setReKohm] = useState<number>(1.0);
  const [beta, setBeta] = useState<number>(100);
  const [vbe, setVbe] = useState<number>(0.7);

  const [showSteps, setShowSteps] = useState<boolean>(false);
  const [guidedMode, setGuidedMode] = useState<boolean>(true);
  const [activeExpIdx, setActiveExpIdx] = useState<number>(0);
  const [expAnswers, setExpAnswers] = useState<Record<string, string>>({});

  const [observationNote, setObservationNote] = useState<string>(() => {
    try {
      return localStorage.getItem('eca-t15-dc-obs') ?? '';
    } catch {
      return '';
    }
  });
  const [conclusionNote, setConclusionNote] = useState<string>(() => {
    try {
      return localStorage.getItem('eca-t15-dc-conc') ?? '';
    } catch {
      return '';
    }
  });
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  const handleTopologyChange = (next: DcBiasTopology) => {
    setTopology(next);
    if (next === 'fixed' && reKohm === 1.0) {
      setReKohm(0.0);
    } else if (next === 'divider' && reKohm === 0.0) {
      setReKohm(1.0);
    }
  };

  const resetDefaults = () => {
    setVcc(12.0);
    setRcKohm(4.7);
    setRbKohm(470);
    setR1Kohm(47.0);
    setR2Kohm(10.0);
    setReKohm(topology === 'fixed' ? 0.0 : 1.0);
    setBeta(100);
    setVbe(0.7);
  };

  const applyExperiment = (expId: string) => {
    if (expId === 'exp-rc') {
      setRcKohm(8.2);
    } else if (expId === 'exp-beta') {
      setBeta(250);
    } else if (expId === 'exp-vcc') {
      setVcc(18.0);
    } else if (expId === 'exp-compare') {
      setVcc(12.0);
      setRcKohm(4.7);
      setRbKohm(470);
      setR1Kohm(47.0);
      setR2Kohm(10.0);
      setBeta(100);
      setVbe(0.7);
      setReKohm(topology === 'fixed' ? 0.0 : 1.0);
    } else if (expId === 'exp-re') {
      setTopology('divider');
      setReKohm(2.2);
    }
  };

  const dc = useMemo(() => {
    const vceSat = 0.2;
    const vTh = topology === 'divider' ? vcc * (r2Kohm / (r1Kohm + r2Kohm)) : vcc;
    const rTh = topology === 'divider' ? (r1Kohm * r2Kohm) / (r1Kohm + r2Kohm) : rbKohm;

    const icSatIdealMa = vcc / (rcKohm + reKohm);
    const icSatMa = Math.max(0, (vcc - vceSat) / (rcKohm + reKohm));

    let ibUa = 0;
    let icMa = 0;
    let ieMa = 0;
    let vce = vcc;
    let vb = vTh;
    let ve = 0;
    let vc = vcc;
    let region: 'cutoff' | 'active' | 'saturation' = 'active';
    let vceRaw = vcc;
    let icRawMa = 0;

    if (vTh <= vbe) {
      region = 'cutoff';
      ibUa = 0;
      icMa = 0;
      ieMa = 0;
      ve = 0;
      vc = vcc;
      vce = vcc;
      vb = vTh;
    } else {
      const ibRawMa = (vTh - vbe) / (rTh + (beta + 1) * reKohm);
      icRawMa = beta * ibRawMa;
      const ieRawMa = (beta + 1) * ibRawMa;
      vceRaw = vcc - icRawMa * rcKohm - ieRawMa * reKohm;

      if (vceRaw <= vceSat) {
        region = 'saturation';
        vce = vceSat;
        // Approximate saturation limit including emitter drop
        icMa = icSatMa;
        ibUa = ibRawMa * 1000;
        ieMa = icMa + ibRawMa;
        ve = Math.min(vcc - vceSat, ieMa * reKohm);
        vc = ve + vceSat;
        vb = ve + vbe;
      } else {
        region = 'active';
        ibUa = ibRawMa * 1000;
        icMa = icRawMa;
        ieMa = ieRawMa;
        ve = ieMa * reKohm;
        vc = vcc - icMa * rcKohm;
        vce = vceRaw;
        vb = ve + vbe;
      }
    }

    const isStiff = topology === 'divider' && reKohm > 0 && rTh <= 0.1 * (beta + 1) * reKohm;
    const isCentered = region === 'active' && Math.abs(vce - vcc / 2) <= vcc * 0.18;
    const regionLabel =
      region === 'cutoff'
        ? 'CUT-OFF (Q1 OFF)'
        : region === 'saturation'
        ? 'SATURATION (CLIPPED)'
        : isCentered
        ? 'ACTIVE · CENTERED Q-POINT'
        : 'ACTIVE REGION';

    // Load-line coordinates (viewBox 0 0 460 250)
    const gx0 = 58;
    const gx1 = 432;
    const gyTop = 26;
    const gyBot = 204;
    const maxVceAxis = Math.ceil(Math.max(vcc, 12) / 4) * 4;
    const maxIcAxis = Math.max(2, Math.ceil(Math.max(icSatIdealMa, icMa) * 1.15));

    const vceToX = (v: number) =>
      gx0 + (Math.max(0, Math.min(maxVceAxis, v)) / maxVceAxis) * (gx1 - gx0);
    const icToY = (i: number) =>
      gyBot - (Math.max(0, Math.min(maxIcAxis, i)) / maxIcAxis) * (gyBot - gyTop);

    return {
      vceSat,
      vTh,
      rTh,
      icSatIdealMa,
      icSatMa,
      icRawMa,
      vceRaw,
      ibUa,
      icMa,
      ieMa,
      vce,
      vb,
      ve,
      vc,
      region,
      regionLabel,
      isStiff,
      isCentered,
      maxVceAxis,
      maxIcAxis,
      gx0,
      gx1,
      gyTop,
      gyBot,
      loadX1: vceToX(0),
      loadY1: icToY(icSatIdealMa),
      loadX2: vceToX(vcc),
      loadY2: icToY(0),
      qx: vceToX(vce),
      qy: icToY(icMa),
      idealMidX: vceToX(vcc / 2),
      idealMidY: icToY(icSatIdealMa / 2),
      satRightX: vceToX(0.45),
      cutoffLeftX: vceToX(Math.max(0, vcc - 0.5)),
    };
  }, [topology, vcc, rcKohm, rbKohm, r1Kohm, r2Kohm, reKohm, beta, vbe]);

  const activeExp = DC_EXPERIMENTS[activeExpIdx] ?? DC_EXPERIMENTS[0];
  const quizScore = DC_QUIZ_QUESTIONS.filter((q) => quizAnswers[q.id] === q.correctId).length;

  return (
    <div className="space-y-5">
      {/* Top Toolbar: Circuit Topology Selector + Action Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono font-bold text-slate-600 uppercase">
            Bias Circuit:
          </span>
          <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5">
            <button
              type="button"
              onClick={() => handleTopologyChange('fixed')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                topology === 'fixed'
                  ? 'bg-[#1e3a5f] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              1. Fixed Bias
            </button>
            <button
              type="button"
              onClick={() => handleTopologyChange('divider')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                topology === 'divider'
                  ? 'bg-[#1e3a5f] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              2. Voltage Divider Bias
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Default
          </button>
        </div>
      </div>

      {/* Live DC Calculations KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 px-3 py-2.5">
          <div className="text-[10px] font-mono font-bold text-indigo-700 uppercase">
            Base &amp; Collector Currents
          </div>
          <div className="mt-0.5 text-base font-bold font-mono text-indigo-950 tabular-nums">
            <MathFormula formula="IC" className="text-indigo-950" /> = {dc.icMa.toFixed(2)} mA
          </div>
          <div className="text-[11px] font-mono text-indigo-700 tabular-nums">
            <MathFormula formula="IB" /> = {dc.ibUa.toFixed(1)} µA · <MathFormula formula="IE" /> = {dc.ieMa.toFixed(2)} mA
          </div>
        </div>

        <div className="rounded-xl bg-sky-50/60 border border-sky-200 px-3 py-2.5">
          <div className="text-[10px] font-mono font-bold text-sky-800 uppercase">
            Operating Voltage <MathFormula formula="VCE" className="normal-case text-sky-800" />
          </div>
          <div className="mt-0.5 text-base font-bold font-mono text-sky-950 tabular-nums">
            <MathFormula formula="VCE" className="text-sky-950" /> = {dc.vce.toFixed(2)} V
          </div>
          <div className="text-[11px] font-mono text-sky-700 tabular-nums">
            <MathFormula formula="IC(sat)" /> = {dc.icSatIdealMa.toFixed(2)} mA
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5">
          <div className="text-[10px] font-mono font-bold text-slate-500 uppercase">
            Node Voltages (<MathFormula formula="VB, VE, VC" className="normal-case text-slate-600" />)
          </div>
          <div className="mt-0.5 text-sm font-bold font-mono text-slate-900 tabular-nums">
            <MathFormula formula="VB" /> = {dc.vb.toFixed(2)} V · <MathFormula formula="VE" /> = {dc.ve.toFixed(2)} V
          </div>
          <div className="text-[11px] font-mono text-slate-600 tabular-nums">
            <MathFormula formula="VC" /> = {dc.vc.toFixed(2)} V {topology === 'divider' && `· VTH=${dc.vTh.toFixed(2)}V`}
          </div>
        </div>

        <div
          className={`rounded-xl border px-3 py-2.5 ${
            dc.region === 'active'
              ? 'bg-emerald-50/70 border-emerald-200'
              : 'bg-rose-50/70 border-rose-200'
          }`}
        >
          <div
            className={`text-[10px] font-mono font-bold uppercase ${
              dc.region === 'active' ? 'text-emerald-800' : 'text-rose-800'
            }`}
          >
            Operating Region
          </div>
          <div
            className={`mt-0.5 text-sm font-bold font-mono ${
              dc.region === 'active' ? 'text-emerald-950' : 'text-rose-950'
            }`}
          >
            {dc.regionLabel}
          </div>
          <div
            className={`text-[11px] font-mono ${
              dc.region === 'active' ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {topology === 'divider'
              ? dc.isStiff
                ? `Stiff divider (RTH=${dc.rTh.toFixed(1)}kΩ)`
                : `RTH=${dc.rTh.toFixed(1)}kΩ (moderate)`
              : 'Fixed Bias (sensitive to β)'}
          </div>
        </div>
      </div>

      {/* Desktop Two-Column Split: Circuit + Load Line on Left (7 cols), Parameter Controls on Right (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Interactive DC Circuit Diagram + Live Q-Point Load Line */}
        <div className="xl:col-span-7 space-y-4">
          {/* Interactive DC Biasing Circuit SVG */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800">
                {topology === 'fixed'
                  ? 'FIXED BIAS DC EQUIVALENT CIRCUIT'
                  : 'VOLTAGE DIVIDER BIAS DC EQUIVALENT CIRCUIT'}
              </span>
              <span className="font-mono text-slate-600 tabular-nums">
                Coupling &amp; Bypass Caps Open at DC (f = 0 Hz)
              </span>
            </div>

            <svg
              viewBox="0 0 460 258"
              className="w-full h-auto block mx-auto"
              role="img"
              aria-label="Interactive BJT Common-Emitter DC Biasing Circuit showing Fixed Bias or Voltage Divider Bias parameters and live DC node voltages and currents"
            >
              <rect x="0" y="0" width="460" height="258" rx="8" fill="#ffffff" />

              {/* +VCC Top Rail */}
              <line x1="95" y1="26" x2="340" y2="26" stroke="#b91c1c" strokeWidth="2.6" />
              <text x="218" y="16" textAnchor="middle" fill="#991b1b" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                +VCC = {vcc.toFixed(1)} V
              </text>

              {/* Ground Rail */}
              <line x1="95" y1="232" x2="340" y2="232" stroke="#1e293b" strokeWidth="2.6" />
              <text x="218" y="248" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                GROUND (0 V)
              </text>

              {topology === 'fixed' ? (
                <>
                  {/* Fixed Bias Base Resistor RB */}
                  <line x1="138" y1="26" x2="138" y2="58" stroke="#1e293b" strokeWidth="2" />
                  <rect x="128" y="58" width="20" height="52" rx="4" fill="#fffbeb" stroke="#d97706" strokeWidth="2" />
                  <line x1="138" y1="110" x2="138" y2="132" stroke="#1e293b" strokeWidth="2" />
                  <text x="118" y="80" textAnchor="end" fill="#92400e" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    RB
                  </text>
                  <text x="118" y="96" textAnchor="end" fill="#b45309" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                    {rbKohm.toFixed(0)} kΩ
                  </text>
                </>
              ) : (
                <>
                  {/* Voltage Divider R1 & R2 */}
                  <line x1="138" y1="26" x2="138" y2="52" stroke="#1e293b" strokeWidth="2" />
                  <rect x="128" y="52" width="20" height="44" rx="4" fill="#fffbeb" stroke="#d97706" strokeWidth="2" />
                  <line x1="138" y1="96" x2="138" y2="132" stroke="#1e293b" strokeWidth="2" />
                  <text x="118" y="72" textAnchor="end" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    R1
                  </text>
                  <text x="118" y="86" textAnchor="end" fill="#b45309" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    {r1Kohm.toFixed(1)} kΩ
                  </text>

                  <line x1="138" y1="132" x2="138" y2="156" stroke="#1e293b" strokeWidth="2" />
                  <rect x="128" y="156" width="20" height="44" rx="4" fill="#fffbeb" stroke="#d97706" strokeWidth="2" />
                  <line x1="138" y1="200" x2="138" y2="232" stroke="#1e293b" strokeWidth="2" />
                  <text x="118" y="176" textAnchor="end" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    R2
                  </text>
                  <text x="118" y="190" textAnchor="end" fill="#b45309" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    {r2Kohm.toFixed(1)} kΩ
                  </text>
                </>
              )}

              {/* Base Node + Open CC1 */}
              <circle cx="138" cy="132" r="4" fill="#4f46e5" />
              <line x1="138" y1="132" x2="246" y2="132" stroke="#4f46e5" strokeWidth="2.2" />
              <text x="192" y="122" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                VB={dc.vb.toFixed(2)}V
              </text>
              <text x="192" y="146" textAnchor="middle" fill="#4338ca" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                IB={dc.ibUa.toFixed(1)}µA →
              </text>

              <line x1="22" y1="132" x2="62" y2="132" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
              <line x1="62" y1="121" x2="62" y2="143" stroke="#94a3b8" strokeWidth="2" />
              <line x1="70" y1="121" x2="70" y2="143" stroke="#94a3b8" strokeWidth="2" />
              <line x1="70" y1="132" x2="138" y2="132" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
              <text x="58" y="114" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                CC1 OPEN
              </text>

              {/* Collector Resistor RC */}
              <line x1="270" y1="26" x2="270" y2="44" stroke="#1e293b" strokeWidth="2" />
              <rect x="260" y="44" width="20" height="44" rx="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
              <line x1="270" y1="88" x2="270" y2="114" stroke="#1e293b" strokeWidth="2" />
              <text x="290" y="63" textAnchor="start" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                RC = {rcKohm.toFixed(1)} kΩ
              </text>
              <text x="290" y="79" textAnchor="start" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                ↓ IC = {dc.icMa.toFixed(2)} mA
              </text>

              {/* Collector Node VC & Open CC2 */}
              <circle cx="270" cy="102" r="4" fill="#059669" />
              <text x="290" y="116" textAnchor="start" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                VC = {dc.vc.toFixed(2)} V
              </text>
              <line x1="270" y1="102" x2="352" y2="102" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
              <line x1="352" y1="91" x2="352" y2="113" stroke="#94a3b8" strokeWidth="2" />
              <line x1="360" y1="91" x2="360" y2="113" stroke="#94a3b8" strokeWidth="2" />
              <line x1="360" y1="102" x2="404" y2="102" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
              <text x="356" y="84" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                CC2 OPEN
              </text>

              {/* NPN Transistor Q1 */}
              <circle cx="260" cy="132" r="22" fill="#f8fafc" stroke="#1e293b" strokeWidth="2.2" />
              <line x1="252" y1="120" x2="252" y2="144" stroke="#1e293b" strokeWidth="3" />
              <line x1="238" y1="132" x2="252" y2="132" stroke="#1e293b" strokeWidth="2" />
              <line x1="252" y1="126" x2="270" y2="114" stroke="#1e293b" strokeWidth="2" />
              <line x1="252" y1="138" x2="270" y2="150" stroke="#1e293b" strokeWidth="2" />
              <polygon points="264,150 270,150 267,143" fill="#1e293b" />
              <text x="290" y="134" textAnchor="start" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Q1 (β={beta}, VBE={vbe.toFixed(2)}V)
              </text>
              <text x="290" y="149" textAnchor="start" fill={dc.region === 'active' ? '#047857' : '#b91c1c'} fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                VCE = {dc.vce.toFixed(2)} V
              </text>

              {/* Emitter Branch (RE or Ground) */}
              {reKohm > 0 ? (
                <>
                  <line x1="270" y1="150" x2="270" y2="168" stroke="#1e293b" strokeWidth="2" />
                  <circle cx="270" cy="161" r="3.6" fill="#0284c7" />
                  <rect x="260" y="168" width="20" height="42" rx="4" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
                  <line x1="270" y1="210" x2="270" y2="232" stroke="#1e293b" strokeWidth="2" />
                  <text x="290" y="167" textAnchor="start" fill="#0369a1" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    VE = {dc.ve.toFixed(2)} V
                  </text>
                  <text x="290" y="191" textAnchor="start" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    RE = {reKohm.toFixed(2)} kΩ
                  </text>
                  <text x="290" y="207" textAnchor="start" fill="#047857" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    ↓ IE = {dc.ieMa.toFixed(2)} mA
                  </text>

                  {/* Open CE indicator */}
                  <line x1="270" y1="161" x2="380" y2="161" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
                  <line x1="370" y1="183" x2="390" y2="183" stroke="#94a3b8" strokeWidth="2" />
                  <line x1="370" y1="191" x2="390" y2="191" stroke="#94a3b8" strokeWidth="2" />
                  <line x1="380" y1="161" x2="380" y2="183" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
                  <line x1="380" y1="191" x2="380" y2="232" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
                  <text x="396" y="190" textAnchor="start" fill="#64748b" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    CE OPEN
                  </text>
                </>
              ) : (
                <>
                  <line x1="270" y1="150" x2="270" y2="232" stroke="#1e293b" strokeWidth="2.2" />
                  <circle cx="270" cy="232" r="3.6" fill="#1e293b" />
                  <text x="290" y="188" textAnchor="start" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    VE = 0.00 V (Direct GND, RE = 0)
                  </text>
                </>
              )}
            </svg>
          </div>

          {/* Live DC Load Line & Q-Point Plot */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-600" />
                DC LOAD LINE &amp; OPERATING POINT (<MathFormula formula="IC" /> vs <MathFormula formula="VCE" />)
              </span>
              <span className="font-mono text-indigo-700 font-semibold tabular-nums">
                Q ({dc.vce.toFixed(2)} V, {dc.icMa.toFixed(2)} mA)
              </span>
            </div>

            <svg
              viewBox="0 0 460 250"
              className="w-full h-auto block mx-auto"
              role="img"
              aria-label="DC load line plotting IC versus VCE with Saturation, Active, and Cut-off regions clearly labeled and live Q-point marker"
            >
              <rect x="0" y="0" width="460" height="250" rx="8" fill="#ffffff" />

              {/* Saturation Region Shading */}
              <rect
                x={dc.gx0}
                y={dc.gyTop}
                width={Math.max(8, dc.satRightX - dc.gx0)}
                height={dc.gyBot - dc.gyTop}
                fill="#fee2e2"
                opacity="0.75"
              />
              <text x={dc.gx0 + 4} y={dc.gyTop + 14} fill="#b91c1c" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                SATURATION
              </text>

              {/* Cut-Off Region Shading (Bottom strip along IC ≈ 0) */}
              <rect
                x={dc.gx0}
                y={dc.gyBot - 14}
                width={dc.gx1 - dc.gx0}
                height="14"
                fill="#fef3c7"
                opacity="0.75"
              />
              <text x={(dc.gx0 + dc.gx1) / 2} y={dc.gyBot - 4} textAnchor="middle" fill="#92400e" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                CUT-OFF REGION (IB = 0, IC ≈ 0)
              </text>

              {/* Active Region Label */}
              <text x={dc.gx0 + (dc.gx1 - dc.gx0) * 0.56} y={dc.gyTop + 18} textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                ACTIVE REGION
              </text>

              {/* Gridlines */}
              {[0.25, 0.5, 0.75, 1].map((f) => {
                const y = dc.gyBot - f * (dc.gyBot - dc.gyTop);
                const icTick = f * dc.maxIcAxis;
                const x = dc.gx0 + f * (dc.gx1 - dc.gx0);
                const vceTick = f * dc.maxVceAxis;
                return (
                  <g key={f}>
                    <line x1={dc.gx0} y1={y} x2={dc.gx1} y2={y} stroke="#f1f5f9" strokeWidth="1" />
                    <text x={dc.gx0 - 6} y={y + 3.5} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                      {icTick.toFixed(1)}
                    </text>
                    <line x1={x} y1={dc.gyTop} x2={x} y2={dc.gyBot} stroke="#f1f5f9" strokeWidth="1" />
                    <text x={x} y={dc.gyBot + 15} textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                      {vceTick.toFixed(0)}V
                    </text>
                  </g>
                );
              })}

              {/* Axes */}
              <line x1={dc.gx0} y1={dc.gyBot} x2={dc.gx1} y2={dc.gyBot} stroke="#334155" strokeWidth="1.8" />
              <line x1={dc.gx0} y1={dc.gyTop} x2={dc.gx0} y2={dc.gyBot} stroke="#334155" strokeWidth="1.8" />
              <text x="14" y={(dc.gyTop + dc.gyBot) / 2} textAnchor="middle" transform={`rotate(-90 14 ${(dc.gyTop + dc.gyBot) / 2})`} fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                IC (mA)
              </text>
              <text x={(dc.gx0 + dc.gx1) / 2} y="238" textAnchor="middle" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Collector-Emitter Voltage VCE (V)
              </text>

              {/* DC Load Line */}
              <line x1={dc.loadX1} y1={dc.loadY1} x2={dc.loadX2} y2={dc.loadY2} stroke="#1e3a5f" strokeWidth="2.8" />

              {/* Ideal Midpoint (VCC/2) */}
              <circle cx={dc.idealMidX} cy={dc.idealMidY} r="5" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="2 2" />
              <text x={dc.idealMidX + 7} y={dc.idealMidY - 7} fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                VCC/2
              </text>

              {/* Q-point guidelines */}
              <line x1={dc.gx0} y1={dc.qy} x2={dc.qx} y2={dc.qy} stroke="#4f46e5" strokeWidth="1.4" strokeDasharray="4 3" />
              <line x1={dc.qx} y1={dc.qy} x2={dc.qx} y2={dc.gyBot} stroke="#4f46e5" strokeWidth="1.4" strokeDasharray="4 3" />

              {/* Q-point Marker */}
              <circle
                cx={dc.qx}
                cy={dc.qy}
                r="6.5"
                fill={dc.region === 'active' ? '#4f46e5' : '#dc2626'}
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text
                x={Math.min(dc.gx1 - 90, dc.qx + 10)}
                y={Math.max(dc.gyTop + 30, dc.qy - 10)}
                fill={dc.region === 'active' ? '#312e81' : '#b91c1c'}
                fontSize="10.5"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                Q ({dc.vce.toFixed(2)}V, {dc.icMa.toFixed(2)}mA)
              </text>

              {/* Intercept Labels */}
              <text x={dc.loadX1 + 6} y={Math.max(dc.gyTop + 26, dc.loadY1 + 2)} fill="#1e3a5f" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {renderSvgNotation('IC(sat)', 9.5)}={dc.icSatIdealMa.toFixed(2)}mA
              </text>
              <text x={dc.loadX2} y={dc.gyBot - 18} textAnchor="middle" fill="#1e3a5f" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                VCC={vcc.toFixed(0)}V
              </text>
            </svg>
          </div>
        </div>

        {/* Right: Parameter Controls & Live Readouts */}
        <div className="xl:col-span-5 rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-indigo-200/60 pb-2.5">
            <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
              DC BIASING PARAMETERS
            </div>
            <span className="text-[11px] font-mono text-slate-500">
              {topology === 'fixed' ? 'Fixed Bias' : 'Voltage Divider'}
            </span>
          </div>

          <div className="space-y-3.5">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <label htmlFor="dc-vcc">Supply Voltage <MathFormula formula="VCC" /></label>
                <span className="font-mono font-bold text-rose-700 tabular-nums">{vcc.toFixed(1)} V</span>
              </div>
              <input id="dc-vcc" type="range" min={5} max={24} step={0.5} value={vcc} onChange={(e) => setVcc(parseFloat(e.target.value))} className="w-full accent-rose-600" />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <label htmlFor="dc-rc">Collector Resistance <MathFormula formula="RC" /></label>
                <span className="font-mono font-bold text-indigo-700 tabular-nums">{rcKohm.toFixed(1)} kΩ</span>
              </div>
              <input id="dc-rc" type="range" min={0.5} max={10.0} step={0.1} value={rcKohm} onChange={(e) => setRcKohm(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
            </div>

            {topology === 'fixed' ? (
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="dc-rb">Base Resistance <MathFormula formula="RB" /></label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">{rbKohm.toFixed(0)} kΩ</span>
                </div>
                <input id="dc-rb" type="range" min={47} max={1000} step={10} value={rbKohm} onChange={(e) => setRbKohm(parseFloat(e.target.value))} className="w-full accent-amber-600" />
              </div>
            ) : (
              <>
                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="dc-r1">Divider Resistor <MathFormula formula="R1" /></label>
                    <span className="font-mono font-bold text-amber-700 tabular-nums">{r1Kohm.toFixed(1)} kΩ</span>
                  </div>
                  <input id="dc-r1" type="range" min={10} max={100} step={1} value={r1Kohm} onChange={(e) => setR1Kohm(parseFloat(e.target.value))} className="w-full accent-amber-600" />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                    <label htmlFor="dc-r2">Divider Resistor <MathFormula formula="R2" /></label>
                    <span className="font-mono font-bold text-amber-700 tabular-nums">{r2Kohm.toFixed(1)} kΩ</span>
                  </div>
                  <input id="dc-r2" type="range" min={2.2} max={47} step={0.5} value={r2Kohm} onChange={(e) => setR2Kohm(parseFloat(e.target.value))} className="w-full accent-amber-600" />
                </div>
              </>
            )}

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <label htmlFor="dc-re">Emitter Resistance <MathFormula formula="RE" /></label>
                <span className="font-mono font-bold text-emerald-700 tabular-nums">{reKohm.toFixed(2)} kΩ</span>
              </div>
              <input id="dc-re" type="range" min={0} max={4.7} step={0.1} value={reKohm} onChange={(e) => setReKohm(parseFloat(e.target.value))} className="w-full accent-emerald-600" />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <label htmlFor="dc-beta">Transistor Current Gain <MathFormula formula="β" /></label>
                <span className="font-mono font-bold text-slate-800 tabular-nums">{beta}</span>
              </div>
              <input id="dc-beta" type="range" min={50} max={300} step={5} value={beta} onChange={(e) => setBeta(parseInt(e.target.value, 10))} className="w-full accent-slate-700" />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                <label htmlFor="dc-vbe">Base–Emitter Turn-On <MathFormula formula="VBE" /></label>
                <span className="font-mono font-bold text-slate-800 tabular-nums">{vbe.toFixed(2)} V</span>
              </div>
              <input id="dc-vbe" type="range" min={0.5} max={0.8} step={0.05} value={vbe} onChange={(e) => setVbe(parseFloat(e.target.value))} className="w-full accent-slate-700" />
            </div>
          </div>

          <div className="rounded-lg bg-white border border-slate-200 p-3 text-xs text-slate-700 space-y-1">
            <div className="font-semibold text-slate-900">Model Assumptions:</div>
            <p className="leading-relaxed">
              Coupling/bypass caps are open at DC. Active mode assumes <MathFormula formula="VBE" /> = {vbe.toFixed(2)} V and <MathFormula formula="IC = β·IB" />; Saturation clamps <MathFormula formula="VCE(sat) = 0.2 V" /> and <MathFormula formula="IC = (VCC − 0.2)/(RC + RE)" />.
            </p>
          </div>
        </div>
      </div>

      {/* Show Calculation Steps Collapsible */}
      {showSteps && (
        <div className="rounded-xl border border-indigo-200 bg-white p-4 space-y-3">
          <div className="text-xs font-mono font-bold text-indigo-900 uppercase">
            Step-by-Step DC Calculation ({topology === 'fixed' ? 'Fixed Bias' : 'Voltage Divider Bias — Thévenin Method'})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm font-mono text-slate-800">
            {topology === 'divider' ? (
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
                <div className="font-sans font-bold text-slate-900">1. Base Thévenin Equivalent</div>
                <div>VTH = VCC × R2 / (R1 + R2) = {vcc.toFixed(1)} × {r2Kohm.toFixed(1)} / ({r1Kohm.toFixed(1)} + {r2Kohm.toFixed(1)}) = <strong>{dc.vTh.toFixed(3)} V</strong></div>
                <div>RTH = R1 ∥ R2 = ({r1Kohm.toFixed(1)} × {r2Kohm.toFixed(1)}) / {(r1Kohm + r2Kohm).toFixed(1)} = <strong>{dc.rTh.toFixed(2)} kΩ</strong></div>
              </div>
            ) : (
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
                <div className="font-sans font-bold text-slate-900">1. Base Loop KVL</div>
                <div>VTH = VCC = <strong>{vcc.toFixed(2)} V</strong>, RTH = RB = <strong>{rbKohm.toFixed(1)} kΩ</strong></div>
                <div>Loop: VCC − IB·RB − VBE − IE·RE = 0</div>
              </div>
            )}

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
              <div className="font-sans font-bold text-slate-900">2. Currents (IB, IC, IE)</div>
              {dc.region === 'cutoff' ? (
                <div className="text-rose-700">Since VTH ({dc.vTh.toFixed(2)} V) ≤ VBE ({vbe.toFixed(2)} V), transistor is in CUT-OFF: IB = 0, IC = 0, IE = 0.</div>
              ) : (
                <>
                  <div>IB = (VTH − VBE) / [RTH + (β + 1)RE] = <strong>{dc.ibUa.toFixed(2)} µA</strong></div>
                  <div>IC = β·IB (unclamped {dc.icRawMa.toFixed(2)} mA) → <strong>{dc.icMa.toFixed(2)} mA</strong>, IE = <strong>{dc.ieMa.toFixed(2)} mA</strong></div>
                </>
              )}
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1 md:col-span-2">
              <div className="font-sans font-bold text-slate-900">3. Output Loop &amp; Saturation Check</div>
              <div>VCE(calc) = VCC − IC·RC − IE·RE = {dc.vceRaw.toFixed(2)} V | IC(sat) = (VCC − 0.2)/(RC + RE) = {dc.icSatMa.toFixed(2)} mA</div>
              <div>
                Result: <strong>{dc.regionLabel}</strong> → VCE = <strong>{dc.vce.toFixed(2)} V</strong>, VB = <strong>{dc.vb.toFixed(2)} V</strong>, VE = <strong>{dc.ve.toFixed(2)} V</strong>, VC = <strong>{dc.vc.toFixed(2)} V</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Guided Experiments Mode (5 Required Experiments) */}
      {guidedMode && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-mono font-bold text-emerald-900 inline-flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-emerald-700" />
              GUIDED DC EXPERIMENTS (SELECT AN EXPERIMENT BELOW)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DC_EXPERIMENTS.map((exp, idx) => (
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
                onClick={() => applyExperiment(activeExp.id)}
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
          <label htmlFor="dc-obs-note" className="text-xs font-bold text-slate-800 block">
            Student Observations (DC Biasing &amp; Q-Point)
          </label>
          <textarea
            id="dc-obs-note"
            rows={3}
            value={observationNote}
            onChange={(e) => {
              const v = e.target.value;
              setObservationNote(v);
              try {
                localStorage.setItem('eca-t15-dc-obs', v);
              } catch {
                // ignore storage limits
              }
            }}
            placeholder="Record how IC, VCE, and the Q-point moved when you changed RC, β, VCC, and RE..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5">
          <label htmlFor="dc-conc-note" className="text-xs font-bold text-slate-800 block">
            Conclusion (Bias Stability &amp; Design Choice)
          </label>
          <textarea
            id="dc-conc-note"
            rows={3}
            value={conclusionNote}
            onChange={(e) => {
              const v = e.target.value;
              setConclusionNote(v);
              try {
                localStorage.setItem('eca-t15-dc-conc', v);
              } catch {
                // ignore storage limits
              }
            }}
            placeholder="Summarize why Voltage Divider Bias with RE offers superior Q-point stability over Fixed Bias..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Check My Understanding Quiz */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-mono font-bold text-slate-900 inline-flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-indigo-600" />
            CHECK MY UNDERSTANDING — DC BIASING QUIZ
          </div>
          <span className="text-xs font-mono font-semibold text-indigo-800 tabular-nums">
            Score: {quizScore} / {DC_QUIZ_QUESTIONS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {DC_QUIZ_QUESTIONS.map((q) => {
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
