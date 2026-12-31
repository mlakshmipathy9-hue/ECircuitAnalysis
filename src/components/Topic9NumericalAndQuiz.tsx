import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, RotateCcw, XCircle } from 'lucide-react';
import { EqBox, KatexExpr } from './DerivationBoard';
import { formatProseNotation } from './MathFormula';

interface NumericalProblem {
  id: number;
  title: string;
  tag: string;
  prompt: string;
  given: string[];
  steps: { label: string; latex: string }[];
  finalLatex: string;
  takeaway: string;
}

const NUMERICAL_PROBLEMS: NumericalProblem[] = [
  {
    id: 1,
    title: 'Problem 1 — Overdrive & Gate-to-Source Voltage',
    tag: 'VTH & VOV',
    prompt:
      'A matched NMOS differential pair is biased with a constant tail current ISS = 0.8 mA. If each transistor has kn\'(W/L) = 5 mA/V² and VTH = 0.6 V, find the balanced drain current, overdrive voltage VOV, and required VGS.',
    given: [
      'I_{SS} = 0.8\\text{ mA}',
      'k_n\'(W/L) = 5\\text{ mA/V}^2',
      'V_{TH} = 0.6\\text{ V}',
    ],
    steps: [
      { label: 'Balanced drain current', latex: 'I_{D1} = I_{D2} = \\frac{I_{SS}}{2} = \\frac{0.8}{2} = 0.4\\text{ mA}' },
      { label: 'Saturation square-law equation', latex: 'I_D = \\frac{1}{2}k_n\'\\left(\\frac{W}{L}\\right)V_{\\mathrm{OV}}^2' },
      { label: 'Solve for overdrive voltage VOV', latex: 'V_{\\mathrm{OV}} = \\sqrt{\\frac{2I_D}{k_n\'(W/L)}} = \\sqrt{\\frac{2(0.4)}{5}} = \\sqrt{0.16} = 0.40\\text{ V}' },
      { label: 'Compute total VGS', latex: 'V_{GS} = V_{TH} + V_{\\mathrm{OV}} = 0.60 + 0.40 = 1.00\\text{ V}' },
    ],
    finalLatex: 'I_D = 0.4\\text{ mA},\\quad V_{\\mathrm{OV}} = 0.40\\text{ V},\\quad V_{GS} = 1.00\\text{ V}',
    takeaway: 'VTH (0.60 V) establishes channel conduction; VOV (0.40 V) is the additional voltage sustaining ID = 0.4 mA.',
  },
  {
    id: 2,
    title: 'Problem 2 — Common-Source Voltage with Grounded Gates',
    tag: 'Node S Bias',
    prompt:
      'Both gate terminals of an NMOS differential pair are connected to ground (0 V). If VTH = 0.65 V and VOV = 0.30 V, determine the common-source voltage VS and verify that both transistors stay ON.',
    given: [
      'V_{G1} = V_{G2} = 0\\text{ V}',
      'V_{TH} = 0.65\\text{ V}',
      'V_{\\mathrm{OV}} = 0.30\\text{ V}',
    ],
    steps: [
      { label: 'Required gate-to-source voltage', latex: 'V_{GS} = V_{TH} + V_{\\mathrm{OV}} = 0.65 + 0.30 = 0.95\\text{ V}' },
      { label: 'Rearrange VGS = VG − VS', latex: 'V_S = V_G - V_{GS}' },
      { label: 'Substitute VG = 0 V', latex: 'V_S = 0 - 0.95 = -0.95\\text{ V}' },
      { label: 'Verify ON condition', latex: 'V_{GS} = 0 - (-0.95) = +0.95\\text{ V} > V_{TH}\\;(0.65\\text{ V})' },
    ],
    finalLatex: 'V_S = -0.95\\text{ V}',
    takeaway: 'With grounded gates, node S must drop below 0 V so VGS remains positive and above threshold.',
  },
  {
    id: 3,
    title: 'Problem 3 — Balanced DC Drain Voltages',
    tag: 'Balanced DC',
    prompt:
      'A symmetric MOS differential pair uses VDD = +3.3 V, ISS = 1.2 mA, and matched drain resistors RD = 1.5 kΩ. With vid = 0 V, calculate ID1, ID2, VD1, VD2, and vod.',
    given: [
      'V_{DD} = +3.3\\text{ V}',
      'I_{SS} = 1.2\\text{ mA}',
      'R_D = 1.5\\text{ k}\\Omega',
    ],
    steps: [
      { label: 'Equal tail-current split', latex: 'I_{D1} = I_{D2} = \\frac{1.2\\text{ mA}}{2} = 0.6\\text{ mA}' },
      { label: 'Voltage drop across each RD', latex: 'I_D R_D = 0.6\\text{ mA} \\times 1.5\\text{ k}\\Omega = 0.90\\text{ V}' },
      { label: 'Drain voltages', latex: 'V_{D1} = V_{D2} = 3.30 - 0.90 = +2.40\\text{ V}' },
      { label: 'Differential output', latex: 'v_{od} = V_{D2} - V_{D1} = 2.40 - 2.40 = 0\\text{ V}' },
    ],
    finalLatex: 'V_{D1} = V_{D2} = +2.40\\text{ V},\\quad v_{od} = 0\\text{ V}',
    takeaway: 'Perfect symmetry produces equal drain voltages and zero differential output.',
  },
  {
    id: 4,
    title: 'Problem 4 — Input Common-Mode Range (ICMR)',
    tag: 'Common-Mode',
    prompt:
      'Find the allowed common-mode input range [VCM(min), VCM(max)] for a differential pair with VDD = +3.0 V, VSS = 3.0 V, minimum tail source voltage VCS = 0.4 V, ISS = 0.8 mA, RD = 2.5 kΩ, VTH = 0.6 V, and VOV = 0.3 V.',
    given: [
      'V_{DD} = +3.0\\text{ V},\\;V_{SS} = 3.0\\text{ V}',
      'V_{CS} = 0.4\\text{ V},\\;I_{SS} = 0.8\\text{ mA}',
      'R_D = 2.5\\text{ k}\\Omega,\\;V_{TH} = 0.6\\text{ V},\\;V_{\\mathrm{OV}} = 0.3\\text{ V}',
    ],
    steps: [
      { label: 'Balanced drain voltage', latex: 'V_D = V_{DD} - \\frac{I_{SS}}{2}R_D = 3.0 - (0.4)(2.5) = +2.00\\text{ V}' },
      { label: 'Upper limit (stay in saturation)', latex: 'V_{CM(\\max)} = V_D + V_{TH} = 2.00 + 0.60 = +2.60\\text{ V}' },
      { label: 'Lower limit (keep tail source active)', latex: 'V_{CM(\\min)} = -V_{SS} + V_{CS} + V_{TH} + V_{\\mathrm{OV}} = -3.0 + 0.4 + 0.6 + 0.3 = -1.70\\text{ V}' },
    ],
    finalLatex: '-1.70\\text{ V} \\le V_{CM} \\le +2.60\\text{ V}',
    takeaway: 'Outside this range, either M1/M2 leave saturation (above VCM(max)) or the tail source no longer has enough voltage to keep ISS constant (below VCM(min)).',
  },
  {
    id: 5,
    title: 'Problem 5 — Partial Current Steering',
    tag: 'Partial Steering',
    prompt:
      'A differential pair has ISS = 2.0 mA, VOV = 0.40 V, VDD = +3.3 V, and RD = 1.0 kΩ. Calculate ID1, ID2, VD1, VD2, and vod when vid = +0.24 V.',
    given: [
      'I_{SS} = 2.0\\text{ mA},\\;V_{\\mathrm{OV}} = 0.40\\text{ V}',
      'v_{id} = +0.24\\text{ V}',
      'V_{DD} = +3.3\\text{ V},\\;R_D = 1.0\\text{ k}\\Omega',
    ],
    steps: [
      { label: 'Check steering ratio vid / VOV', latex: '\\frac{v_{id}}{V_{\\mathrm{OV}}} = \\frac{0.24}{0.40} = 0.60 < \\sqrt{2}\\;(1.414)' },
      { label: 'Compute current shift Δi', latex: '\\Delta i = \\frac{I_{SS}}{2}(0.60)\\sqrt{1 - \\left(\\frac{0.60}{2}\\right)^2} = 0.60\\sqrt{0.91} = 0.572\\text{ mA}' },
      { label: 'Redistributed drain currents', latex: 'I_{D1} = 1.00 + 0.572 = 1.572\\text{ mA},\\quad I_{D2} = 1.00 - 0.572 = 0.428\\text{ mA}' },
      { label: 'Drain voltages & output', latex: 'V_{D1} = 3.3 - 1.572 = 1.728\\text{ V},\\;V_{D2} = 3.3 - 0.428 = 2.872\\text{ V}' },
    ],
    finalLatex: 'I_{D1} = 1.572\\text{ mA},\\;I_{D2} = 0.428\\text{ mA},\\;v_{od} = +1.144\\text{ V}',
    takeaway: 'Because vid < √2·VOV (0.566 V), both devices stay ON while sharing ISS unequally (78.6% / 21.4%).',
  },
  {
    id: 6,
    title: 'Problem 6 — Full Current Steering & Clamped Output',
    tag: 'Full Steering',
    prompt:
      'For ISS = 1.6 mA, VOV = 0.30 V, VDD = +3.0 V, and RD = 1.2 kΩ, find the full-steering threshold |vid(max)|. Then determine ID1, ID2, VD1, VD2, and vod when vid = +0.50 V.',
    given: [
      'I_{SS} = 1.6\\text{ mA},\\;V_{\\mathrm{OV}} = 0.30\\text{ V}',
      'V_{DD} = +3.0\\text{ V},\\;R_D = 1.2\\text{ k}\\Omega',
      'v_{id} = +0.50\\text{ V}',
    ],
    steps: [
      { label: 'Full-steering input limit', latex: '|v_{id(\\max)}| = \\sqrt{2}\\,V_{\\mathrm{OV}} = 1.414 \\times 0.30 = 0.424\\text{ V}' },
      { label: 'Compare applied input', latex: 'v_{id} = +0.50\\text{ V} > +0.424\\text{ V} \\Rightarrow M_2\\text{ is OFF}' },
      { label: 'Switched drain currents', latex: 'I_{D1} \\approx I_{SS} = 1.60\\text{ mA},\\quad I_{D2} \\approx 0\\text{ mA}' },
      { label: 'Clamped drain voltages & vod', latex: 'V_{D1} = 3.0 - (1.60)(1.2) = +1.08\\text{ V},\\;V_{D2} = +3.00\\text{ V}' },
    ],
    finalLatex: '|v_{id(\\max)}| = 0.424\\text{ V},\\quad v_{od(\\max)} = +1.92\\text{ V}',
    takeaway: 'Any differential input above +0.424 V leaves all of ISS in M1 and keeps vod clamped at +1.92 V.',
  },
  {
    id: 7,
    title: 'Problem 7 — Small-Signal Gain and CMRR',
    tag: 'Characteristics',
    prompt:
      'A matched MOS differential pair operates with ISS = 1.0 mA, VOV = 0.25 V, RD = 4 kΩ, and a practical tail current-source resistance RSS = 50 kΩ (neglect ro). Calculate gm, balanced differential gain Ad, single-ended gain Ad(SE), single-ended common-mode gain Acm(SE), and CMRR in dB.',
    given: [
      'I_{SS} = 1.0\\text{ mA},\\; V_{OV} = 0.25\\text{ V}',
      'R_D = 4\\text{ k}\\Omega,\\; R_{SS} = 50\\text{ k}\\Omega',
    ],
    steps: [
      { label: 'Balanced drain current and transconductance', latex: 'I_D = \\frac{I_{SS}}{2} = 0.5\\text{ mA},\\quad g_m = \\frac{2I_D}{V_{OV}} = \\frac{1.0}{0.25} = 4.0\\text{ mA/V}' },
      { label: 'Balanced and single-ended differential gain', latex: 'A_d = g_m R_D = (4.0)(4) = 16\\text{ V/V},\\quad A_{d(\\text{SE})} = \\pm\\frac{1}{2}g_m R_D = \\pm 8\\text{ V/V}' },
      { label: 'Single-ended common-mode gain', latex: 'A_{cm(\\text{SE})} = -\\frac{g_m R_D}{1 + 2g_m R_{SS}} = -\\frac{16}{1 + 2(4.0)(50)} = -\\frac{16}{401} \\approx -0.0399\\text{ V/V}' },
      { label: 'Single-ended CMRR (ratio and dB)', latex: '\\text{CMRR}_{(\\text{SE})} = \\left|\\frac{A_{d(\\text{SE})}}{A_{cm(\\text{SE})}}\\right| = \\frac{1}{2} + g_m R_{SS} = 200.5 \\Rightarrow \\text{CMRR}_{\\text{dB}} = 20\\log_{10}(200.5) \\approx 46.04\\text{ dB}' },
    ],
    finalLatex: 'A_d = 16\\text{ V/V},\\; A_{cm(\\text{SE})} \\approx -0.0399\\text{ V/V},\\; \\text{CMRR}_{\\text{dB}} \\approx 46.04\\text{ dB}',
    takeaway: 'A larger tail resistance RSS significantly suppresses single-ended common-mode gain and raises CMRR.',
  },
];

export const Topic9NumericalProblems: React.FC = () => {
  const [openMap, setOpenMap] = useState<Record<number, boolean>>({ 1: true });

  const toggle = (id: number) => {
    setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Seven worked DC, large-signal, and characteristic problems covering Topic 1.9.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const all: Record<number, boolean> = {};
              NUMERICAL_PROBLEMS.forEach((p) => {
                all[p.id] = true;
              });
              setOpenMap(all);
            }}
            className="px-2.5 py-1 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={() => setOpenMap({})}
            className="px-2.5 py-1 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Collapse All
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {NUMERICAL_PROBLEMS.map((prob) => {
          const isOpen = Boolean(openMap[prob.id]);
          return (
            <div
              key={prob.id}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden"
            >
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-[#102a4c]">
                  {formatProseNotation(prob.title, `t9-np-t-${prob.id}`)}
                </div>
                <span className="text-[11px] font-mono font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                  {formatProseNotation(prob.tag, `t9-np-tag-${prob.id}`)}
                </span>
              </div>

              <div className="p-4 space-y-3">
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {formatProseNotation(prob.prompt, `t9-np-p-${prob.id}`)}
                </p>

                <div className="flex flex-wrap gap-2">
                  {prob.given.map((g, gi) => (
                    <div
                      key={gi}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 overflow-x-auto max-w-full"
                    >
                      <KatexExpr latex={g} className="text-[13px] sm:text-[14px]" />
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => toggle(prob.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1e3a5f] hover:underline"
                >
                  {isOpen ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      Hide Step-by-Step Solution
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      Show Step-by-Step Solution
                    </>
                  )}
                </button>

                {isOpen && (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50/30 p-3.5 space-y-2.5">
                    {prob.steps.map((st, si) => (
                      <div
                        key={si}
                        className="rounded-md border border-slate-200 bg-white px-3 py-2 flex flex-col gap-1"
                      >
                        <div className="text-xs font-semibold text-[#102a4c]">
                          Step {si + 1}: {formatProseNotation(st.label, `t9-np-sl-${prob.id}-${si}`)}
                        </div>
                        <div className="w-full overflow-x-auto text-center">
                          <KatexExpr latex={st.latex} className="text-[13.5px] sm:text-[15px]" />
                        </div>
                      </div>
                    ))}

                    <div className="w-full overflow-x-auto flex justify-center pt-1">
                      <EqBox variant="final">
                        <KatexExpr
                          latex={prob.finalLatex}
                          className="text-[14px] sm:text-[16px] font-bold text-[#102a4c]"
                        />
                      </EqBox>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed pt-1 border-t border-indigo-200/70">
                      <strong className="text-[#102a4c]">Key check:</strong>{' '}
                      {formatProseNotation(prob.takeaway, `t9-np-tk-${prob.id}`)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question:
      'In a balanced MOS differential pair with grounded gates (VG1 = VG2 = 0 V), why is the common-source voltage VS negative?',
    options: [
      'Because VDD pulls node S below ground.',
      'To keep VGS = VG − VS positive and above VTH so both NMOS devices stay ON.',
      'Because drain resistors RD invert the source voltage.',
      'Because ID1 + ID2 equals zero at balance.',
    ],
    correctIndex: 1,
    explanation:
      'Since VG = 0 V, rearranging VGS = VG − VS gives VS = −VGS = −(VTH + VOV) < 0 V.',
  },
  {
    id: 2,
    question:
      'Which statement correctly distinguishes threshold voltage (VTH) from overdrive voltage (VOV)?',
    options: [
      'VTH depends on drain current ID, while VOV is fixed during fabrication.',
      'Both VTH and VOV are always equal to 0.7 V in silicon MOSFETs.',
      'VTH is the fixed minimum VGS needed to turn the transistor ON; VOV = VGS − VTH is the extra voltage that controls ID.',
      'VOV is negative for an ON NMOS transistor.',
    ],
    correctIndex: 2,
    explanation:
      'VTH is a fixed voltage set during chip making to turn the channel ON, while VOV = VGS − VTH is set by the DC current (ID ∝ VOV²).',
  },
  {
    id: 3,
    question:
      'Why is a constant tail current source ISS preferred over a simple resistor in the common-source leg?',
    options: [
      'It forces ID1 + ID2 = ISS, preventing common-mode gate shifts from changing branch currents.',
      'It doubles the supply voltage VDD.',
      'It forces both transistors into the triode region.',
      'It eliminates the need for drain load resistors RD.',
    ],
    correctIndex: 0,
    explanation:
      'An ideal constant current source holds ID1 + ID2 fixed even when both gates move together by VCM, enabling strong common-mode rejection.',
  },
  {
    id: 4,
    question:
      'For a matched pair with VOV = 0.25 V, at what differential input voltage |vid| does full current steering occur?',
    options: [
      '0.125 V',
      '0.25 V',
      '0.354 V (√2 · VOV)',
      '0.50 V (2 · VOV)',
    ],
    correctIndex: 2,
    explanation:
      'Full current steering occurs at |vid(max)| = √2 · VOV = 1.414 × 0.25 V ≈ 0.354 V, where one transistor turns OFF and the other carries ISS.',
  },
  {
    id: 5,
    question:
      'During partial current steering (0 < |vid| < √2·VOV), what is true about M1 and M2?',
    options: [
      'Both transistors are OFF.',
      'One transistor carries all of ISS and the other is in cutoff.',
      'Both transistors remain ON in saturation and share ISS unequally with ID1 + ID2 = ISS.',
      'The sum ID1 + ID2 rises above ISS.',
    ],
    correctIndex: 2,
    explanation:
      'Until |vid| reaches √2·VOV, both devices conduct in saturation while current smoothly shifts from one branch to the other.',
  },
  {
    id: 6,
    question:
      'In a single-input balanced-output differential amplifier, how are the input and output connections arranged?',
    options: [
      'Inputs applied to both gates; output taken from one drain to ground.',
      'Input applied to one gate with the other grounded (AC); output measured between both drains.',
      'Inputs applied to both gates; output measured between both drains.',
      'Input applied to one gate with the other grounded; output taken from one drain to ground.',
    ],
    correctIndex: 1,
    explanation:
      'Single input means one gate receives the signal while the other is grounded for AC analysis; balanced output means the output is taken between the two drains (Vod = VD2 − VD1).',
  },
  {
    id: 7,
    question:
      'What happens if the common-mode input voltage VCM exceeds VCM(max) in a MOS differential pair?',
    options: [
      'The tail current source turns OFF first.',
      'Both MOSFETs enter the triode (linear) region and differential gain drops.',
      'The differential output voltage doubles.',
      'Both MOSFETs enter complete current steering.',
    ],
    correctIndex: 1,
    explanation:
      'Above VCM(max) = VDD − (ISS/2)RD + VTH, the drain-to-source voltage falls below VOV, pushing M1 and M2 out of saturation into the triode region.',
  },
  {
    id: 8,
    question:
      'Which change directly improves the single-ended Common-Mode Rejection Ratio (CMRR) of a MOS differential pair?',
    options: [
      'Increasing the tail current-source output resistance RSS.',
      'Reducing RSS toward zero.',
      'Leaving one transistor much larger than the other.',
      'Removing the tail current source completely.',
    ],
    correctIndex: 0,
    explanation:
      'Since CMRR(SE) = 1/2 + gm·RSS, a larger tail output resistance RSS reduces common-mode gain and directly raises CMRR.',
  },
];

export const Topic9AssessmentQuiz: React.FC = () => {
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
        <div>
          <div className="text-sm font-semibold text-[#102a4c]">
            Assessment Quiz
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Eight multiple-choice questions covering configurations, <KatexExpr latex="V_{TH}" className="text-[12px]" /> versus <KatexExpr latex="V_{\mathrm{OV}}" className="text-[12px]" />, current steering, ICMR, and CMRR.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[#102a4c] tabular-nums">
            Score: {correctCount} / {QUIZ_QUESTIONS.length}
            {answeredCount < QUIZ_QUESTIONS.length ? ` (${answeredCount} answered)` : ''}
          </span>
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Quiz
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {QUIZ_QUESTIONS.map((q) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2.5"
            >
              <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-relaxed">
                <span className="font-mono text-indigo-700 mr-1.5">Q{q.id}.</span>
                {formatProseNotation(q.question, `t9-qz-q-${q.id}`)}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, optIdx) => {
                  const selected = picked === optIdx;
                  const rightOpt = optIdx === q.correctIndex;
                  let style =
                    'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-[#1e3a5f]/50 hover:bg-slate-50';
                  if (isAnswered) {
                    if (rightOpt) {
                      style = 'border-emerald-400 bg-emerald-50 text-emerald-950 font-semibold';
                    } else if (selected && !rightOpt) {
                      style = 'border-rose-400 bg-rose-50 text-rose-950';
                    } else {
                      style = 'border-slate-200 bg-white text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`text-left px-3 py-2 rounded-md border text-xs leading-snug transition-colors flex items-start gap-2 ${style}`}
                    >
                      <span className="font-mono font-bold shrink-0">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <span>{formatProseNotation(opt, `t9-qz-o-${q.id}-${optIdx}`)}</span>
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`rounded-md border px-3 py-2 text-xs leading-relaxed flex items-start gap-2 ${
                    isCorrect
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                      : 'border-rose-200 bg-rose-50/70 text-rose-950'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span>
                    <strong>{isCorrect ? 'Correct:' : 'Not quite:'}</strong>{' '}
                    {formatProseNotation(q.explanation, `t9-qz-ex-${q.id}`)}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
