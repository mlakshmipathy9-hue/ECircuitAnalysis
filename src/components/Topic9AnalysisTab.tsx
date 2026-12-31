import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import { DerivationBoard, EqBox, KatexExpr } from './DerivationBoard';

type AnalysisSectionId =
  | 't19-an-1'
  | 't19-an-2'
  | 't19-an-3'
  | 't19-an-4'
  | 't19-an-5'
  | 't19-an-6'
  | 't19-an-7'
  | 't19-an-8';

const ANALYSIS_JUMP_LINKS: { id: AnalysisSectionId; label: string }[] = [
  { id: 't19-an-1', label: '1. Input & Output' },
  { id: 't19-an-2', label: '2. Ad (Dual Bal)' },
  { id: 't19-an-3', label: '3. Ad (Dual Unbal)' },
  { id: 't19-an-4', label: '4. Single-Input Gain' },
  { id: 't19-an-5', label: '5. Acm' },
  { id: 't19-an-6', label: '6. CMRR' },
  { id: 't19-an-7', label: '7. Input R' },
  { id: 't19-an-8', label: '8. Output R' },
];

export const Topic9AnalysisTab: React.FC = () => {
  const [activeSection, setActiveSection] = useState<AnalysisSectionId>('t19-an-1');

  return (
    <div className="space-y-5">
      {/* Intro & intra-tab jump strip */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            Mathematical Performance Analysis
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Step-by-step small-signal derivations around the balanced DC bias (<KatexExpr latex="I_{D1} = I_{D2} = I_{SS}/2" className="text-[13px]" />). Each derivation states the objective, configuration, fundamental equation, intermediate steps, final result, and physical meaning.
          </p>
        </div>

        <div className="p-4 sm:px-6 space-y-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
            <strong className="text-[#102a4c]">Symbols used in this tab:</strong>{' '}
            <KatexExpr latex="g_m = \dfrac{2I_D}{V_{OV}} = \dfrac{I_{SS}}{V_{OV}}" className="text-[12.5px]" /> (transconductance of each matched MOSFET),{' '}
            <KatexExpr latex="R_D" className="text-[12.5px]" /> (matched drain resistor),{' '}
            <KatexExpr latex="r_o" className="text-[12.5px]" /> (finite MOSFET output resistance), and{' '}
            <KatexExpr latex="R_{SS}" className="text-[12.5px]" /> (finite tail current-source output resistance).
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Analysis derivations">
            {ANALYSIS_JUMP_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveSection(item.id)}
                  className={`px-2.5 py-1 rounded-md border text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] font-semibold'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#1e3a5f] hover:text-[#102a4c] hover:bg-[#eef3f9]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 1. Differential Input and Output Voltage Relationships */}
      {activeSection === 't19-an-1' && (
      <section id="t19-an-1" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200">
          <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
            1. Differential Input and Output Voltage Relationships
          </h4>
        </div>
        <div className="p-5 sm:p-6">
          <DerivationBoard
            heading="Decomposing Arbitrary Gate Inputs & Finding Small-Signal Output"
            subtitle="Objective: Express VG1, VG2 in terms of Vid and VCM, and relate the drain output voltages to small-signal current changes. Condition: Matched MOS pair in saturation."
            steps={[
              {
                label: 'Define the differential and common-mode input voltages.',
                equation: <KatexExpr latex="v_{id} = v_{g1} - v_{g2}, \qquad v_{cm} = \frac{v_{g1} + v_{g2}}{2}" className="text-[14px] sm:text-[15px] font-semibold" />,
                supportNote: 'Any pair of gate signals splits cleanly into a difference component (vid) and an average component (vcm).',
              },
              {
                label: 'Solve simultaneously for the two individual gate inputs.',
                equation: <KatexExpr latex="v_{g1} = v_{cm} + \frac{v_{id}}{2}, \qquad v_{g2} = v_{cm} - \frac{v_{id}}{2}" className="text-[14px] sm:text-[15px] font-semibold" />,
                supportEquations: [
                  <KatexExpr key="io-2a" latex="v_{g1} + v_{g2} = 2v_{cm},\;\; v_{g1} - v_{g2} = v_{id}" className="text-[12.5px]" />,
                ],
                supportNote: 'Adding and subtracting both equations isolates vg1 and vg2.',
              },
              {
                label: 'Write the small-signal drain currents for pure differential input (vcm = 0, vs = 0).',
                equation: <KatexExpr latex="i_{d1} = +g_m \frac{v_{id}}{2}, \qquad i_{d2} = -g_m \frac{v_{id}}{2}" className="text-[14px] sm:text-[15px] font-semibold" />,
                supportEquations: [
                  <KatexExpr key="io-3a" latex="i_{d1} + i_{d2} = 0\;\;(\text{constant } I_{SS})" className="text-[12.5px]" />,
                ],
                supportNote: 'Node S stays at AC ground (vs = 0), so vgs1 = +vid/2 and vgs2 = −vid/2.',
              },
              {
                label: 'Convert each drain current into its drain voltage using Ohm’s law across RD.',
                equation: <KatexExpr latex="v_{d1} = -\frac{1}{2}g_m R_D v_{id}, \qquad v_{d2} = +\frac{1}{2}g_m R_D v_{id}" className="text-[14px] sm:text-[15px] font-semibold" />,
                supportEquations: [
                  <KatexExpr key="io-4a" latex="v_{d1} = -i_{d1}R_D,\;\; v_{d2} = -i_{d2}R_D" className="text-[12.5px]" />,
                ],
                supportNote: 'Increasing drain current increases the drop across RD, lowering that drain voltage.',
              },
              {
                label: 'Form the differential output voltage vod = vd2 − vd1.',
                equation: <KatexExpr latex="v_{od} = v_{d2} - v_{d1} = (i_{d1} - i_{d2})R_D = g_m R_D v_{id}" className="text-[14px] sm:text-[15px] font-semibold" />,
                supportNote: 'Subtracting the two opposite-phase drain swings adds their magnitudes together.',
              },
            ]}
            finalLabel="Key Input–Output Relationships"
            finalExpression={
              <EqBox variant="final">
                <KatexExpr latex="v_{id} = v_{g1} - v_{g2},\quad v_{od} = v_{d2} - v_{d1} = g_m R_D v_{id}" className="text-[14px] sm:text-[15px] font-bold text-[#102a4c]" />
              </EqBox>
            }
            physicalInterpretation={
              <p>
                <strong>Physical significance:</strong> Pure differential signals drive <KatexExpr latex="M_1" className="text-[12.5px]" /> and <KatexExpr latex="M_2" className="text-[12.5px]" /> equally and oppositely, creating two complementary drain swings (<KatexExpr latex="v_{d1} = -v_{d2}" className="text-[12.5px]" />) whose difference doubles the useful output signal.
              </p>
            }
          />
        </div>
      </section>
      )}

      {/* 2. Differential Gain — Dual-Input Balanced-Output */}
      {activeSection === 't19-an-2' && (
      <section id="t19-an-2" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
            2. Differential Gain — Dual-Input Balanced-Output
          </h4>
          <span className="text-[11px] font-mono font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
            Output: VD2 − VD1
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <DerivationBoard
            heading="Balanced Differential Voltage Gain (Ad)"
            subtitle="Objective: Find Ad = vod / vid. Configuration: Dual-input (vg1, vg2 active), balanced output taken between VD2 and VD1."
            steps={[
              {
                label: 'Start with the definition of differential voltage gain.',
                equation: <KatexExpr latex="A_d = \frac{v_{od}}{v_{id}} = \frac{v_{d2} - v_{d1}}{v_{id}}" className="text-[15px] font-semibold" />,
                supportNote: 'Both inputs are applied and output is measured differentially across both drains.',
              },
              {
                label: 'Substitute the differential drain voltages (ro neglected).',
                equation: <KatexExpr latex="A_d = \frac{\left(+\frac{1}{2}g_m R_D v_{id}\right) - \left(-\frac{1}{2}g_m R_D v_{id}\right)}{v_{id}}" className="text-[13.5px] sm:text-[14.5px] font-semibold" />,
                supportNote: 'From the differential half-circuit with node S at virtual AC ground (vs = 0).',
              },
              {
                label: 'Combine the two halves and cancel vid.',
                equation: <KatexExpr latex="A_d = g_m R_D" className="text-[15.5px] font-bold text-[#102a4c]" />,
                supportNote: 'If finite MOSFET output resistance ro is included, replace RD with RD ∥ ro.',
              },
              {
                label: 'Include finite transistor output resistance ro (practical case).',
                equation: <KatexExpr latex="A_d = g_m (R_D \parallel r_o)" className="text-[15px] font-semibold" />,
                supportNote: 'Each drain sees RD in parallel with its own channel-length modulation resistance ro.',
              },
            ]}
            finalLabel="Dual-Input Balanced-Output Gain"
            finalExpression={
              <EqBox variant="final">
                <KatexExpr latex="A_d = g_m R_D \quad \big[\text{with } r_o:\; g_m(R_D \parallel r_o)\big]" className="text-[14px] sm:text-[15px] font-bold text-[#102a4c]" />
              </EqBox>
            }
            physicalInterpretation={
              <p>
                <strong>Physical significance:</strong> The balanced differential pair achieves the same voltage gain magnitude (<KatexExpr latex="g_m R_D" className="text-[12.5px]" />) as a single common-source amplifier while simultaneously rejecting common-mode noise.
              </p>
            }
          />
        </div>
      </section>
      )}

      {/* 3. Differential Gain — Dual-Input Unbalanced-Output */}
      {activeSection === 't19-an-3' && (
      <section id="t19-an-3" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
            3. Differential Gain — Dual-Input Unbalanced-Output
          </h4>
          <span className="text-[11px] font-mono font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
            Output: VD2 (or VD1) to GND
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <DerivationBoard
            heading="Single-Ended Differential Voltage Gain (Ad(SE))"
            subtitle="Objective: Find vo / vid. Configuration: Dual-input (vg1, vg2 active), unbalanced output measured from one drain to ground."
            steps={[
              {
                label: 'Define the single-ended gain at drain VD2 with respect to ground.',
                equation: <KatexExpr latex="A_{d(\text{SE})} = \frac{v_o}{v_{id}} = \frac{v_{d2}}{v_{id}}" className="text-[15px] font-semibold" />,
                supportNote: 'Only one drain terminal is used as the output; the other drain is left unused.',
              },
              {
                label: 'Substitute the drain voltage vd2 from the differential half-circuit.',
                equation: <KatexExpr latex="A_{d(\text{SE})} = \frac{+\frac{1}{2}g_m R_D v_{id}}{v_{id}} = +\frac{1}{2}g_m R_D" className="text-[14.5px] sm:text-[15px] font-semibold" />,
                supportNote: 'Taking the output at VD1 instead yields −(1/2)gm RD (inverted polarity).',
              },
              {
                label: 'Generalize with finite output resistance ro.',
                equation: <KatexExpr latex="A_{d(\text{SE})} = \pm \frac{1}{2} g_m (R_D \parallel r_o)" className="text-[15px] font-semibold" />,
                supportNote: '“+” applies to drain VD2; “−” applies to drain VD1.',
              },
            ]}
            finalLabel="Dual-Input Unbalanced-Output Gain"
            finalExpression={
              <EqBox variant="final">
                <KatexExpr latex="A_{d(\text{SE})} = \pm \frac{1}{2} g_m R_D \quad (\text{half of } A_d)" className="text-[14px] sm:text-[15px] font-bold text-[#102a4c]" />
              </EqBox>
            }
            physicalInterpretation={
              <p>
                <strong>Physical significance:</strong> Measuring only one drain relative to ground discards the complementary swing on the opposite drain, so the voltage gain drops by exactly a factor of <strong>two (6 dB)</strong> compared to the balanced output.
              </p>
            }
          />
        </div>
      </section>
      )}

      {/* 4. Single-Input Differential Gain Relationships */}
      {activeSection === 't19-an-4' && (
      <section id="t19-an-4" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
            4. Single-Input Differential Gain Relationships
          </h4>
          <span className="text-[11px] font-mono font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
            vg2 = 0 · Balanced &amp; Unbalanced Output
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <DerivationBoard
            heading="Single-Input Balanced & Unbalanced Voltage Gains"
            subtitle="Objective: Find gain when only M1 receives the AC signal (vg2 = 0). Condition: High RSS so common-mode response is negligible."
            steps={[
              {
                label: 'Set vg2 = 0 in the input decomposition equations.',
                equation: <KatexExpr latex="v_{id} = v_{g1} - 0 = v_{g1}, \qquad v_{cm} = \frac{v_{g1}}{2}" className="text-[14px] sm:text-[15px] font-semibold" />,
                supportNote: 'A single-ended input is mathematically equal to a differential input vid = vg1 plus a common-mode input vcm = vg1/2.',
              },
              {
                label: 'Apply superposition with an ideal tail source (Acm ≈ 0).',
                equation: <KatexExpr latex="v_{d1} \approx -\frac{1}{2}g_m R_D v_{g1}, \qquad v_{d2} \approx +\frac{1}{2}g_m R_D v_{g1}" className="text-[14px] sm:text-[15px] font-semibold" />,
                supportNote: 'The common-mode component is rejected; node S moves by vg1/2, coupling the signal into M2.',
              },
              {
                label: 'Calculate Single-Input Balanced-Output gain.',
                equation: <KatexExpr latex="A_{d(\text{SIBO})} = \frac{v_{d2} - v_{d1}}{v_{g1}} = g_m R_D" className="text-[15px] font-semibold" />,
                supportNote: 'Measured across both drains VD2 and VD1.',
              },
              {
                label: 'Calculate Single-Input Unbalanced-Output gain.',
                equation: <KatexExpr latex="A_{d(\text{SIUO})} = \frac{v_{d2}}{v_{g1}} = +\frac{1}{2}g_m R_D \quad \left(\frac{v_{d1}}{v_{g1}} = -\frac{1}{2}g_m R_D\right)" className="text-[14px] sm:text-[14.5px] font-semibold" />,
                supportNote: 'VD2 provides non-inverting gain; VD1 provides inverting gain relative to ground.',
              },
            ]}
            finalLabel="Single-Input Gain Summary"
            finalExpression={
              <EqBox variant="final">
                <KatexExpr latex="A_{d(\text{SIBO})} = g_m R_D,\qquad A_{d(\text{SIUO})} = \pm \frac{1}{2} g_m R_D" className="text-[14px] sm:text-[15px] font-bold text-[#102a4c]" />
              </EqBox>
            }
            physicalInterpretation={
              <p>
                <strong>Physical significance:</strong> With an ideal tail source, grounding one gate produces the same differential gain as driving both gates oppositely, because the shared source node <KatexExpr latex="S" className="text-[12.5px]" /> automatically splits <KatexExpr latex="v_{g1}" className="text-[12.5px]" /> equally across <KatexExpr latex="M_1" className="text-[12.5px]" /> and <KatexExpr latex="M_2" className="text-[12.5px]" />.
              </p>
            }
          />
        </div>
      </section>
      )}

      {/* 5. Common-Mode Gain */}
      {activeSection === 't19-an-5' && (
      <section id="t19-an-5" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
            5. Common-Mode Gain (<KatexExpr latex="A_{cm}" className="text-[16px]" />)
          </h4>
          <span className="text-[11px] font-mono font-semibold text-sky-800 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded">
            vg1 = vg2 = vcm · Balanced &amp; Single-Ended
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <DerivationBoard
            heading="Practical Common-Mode Half-Circuit Analysis"
            subtitle="Objective: Find Acm for both balanced and single-ended outputs. Condition: vg1 = vg2 = vcm with finite tail resistance RSS (neglect ro)."
            steps={[
              {
                label: 'Split the tail resistance RSS symmetrically into two parallel half-circuits.',
                equation: <KatexExpr latex="R_{SS} = (2R_{SS}) \parallel (2R_{SS})" className="text-[14.5px] font-semibold" />,
                supportNote: 'Each MOSFET sees a source degeneration resistor of 2RSS connected to AC ground.',
              },
              {
                label: 'Write the gate-to-source voltage in one half-circuit.',
                equation: <KatexExpr latex="v_{gs} = v_{cm} - v_s = v_{cm} - (g_m v_{gs})(2R_{SS})" className="text-[14px] sm:text-[15px] font-semibold" />,
                supportEquations: [
                  <KatexExpr key="cm-2a" latex="v_s = i_d(2R_{SS}),\;\; i_d = g_m v_{gs}" className="text-[12.5px]" />,
                ],
                supportNote: 'The source voltage rises with vcm, opposing the increase in vgs (negative feedback).',
              },
              {
                label: 'Solve for vgs and find drain current id.',
                equation: <KatexExpr latex="v_{gs} = \frac{v_{cm}}{1 + 2g_m R_{SS}} \;\Rightarrow\; i_d = \frac{g_m v_{cm}}{1 + 2g_m R_{SS}}" className="text-[13.5px] sm:text-[14.5px] font-semibold" />,
                supportNote: 'Collecting vgs terms gives vgs(1 + 2gm RSS) = vcm.',
              },
              {
                label: 'Compute single-ended common-mode output voltage and gain.',
                equation: <KatexExpr latex="A_{cm(\text{SE})} = \frac{-i_d R_D}{v_{cm}} = -\frac{g_m R_D}{1 + 2g_m R_{SS}} \approx -\frac{R_D}{2R_{SS}}" className="text-[13.5px] sm:text-[14.5px] font-semibold" />,
                supportNote: 'The approximation holds when 2gm RSS ≫ 1. For balanced output, vd2 − vd1 = 0 ⇒ Acm(bal) = 0.',
              },
            ]}
            finalLabel="Common-Mode Voltage Gain"
            finalExpression={
              <EqBox variant="final">
                <KatexExpr latex="A_{cm(\text{bal})} = 0,\qquad A_{cm(\text{SE})} = -\frac{g_m R_D}{1 + 2g_m R_{SS}} \approx -\frac{R_D}{2R_{SS}}" className="text-[13px] sm:text-[14px] font-bold text-[#102a4c]" />
              </EqBox>
            }
            physicalInterpretation={
              <p>
                <strong>Physical significance:</strong> The resistance <KatexExpr latex="2R_{SS}" className="text-[12.5px]" /> provides strong source degeneration for common-mode signals. Increasing <KatexExpr latex="R_{SS}" className="text-[12.5px]" /> drives single-ended <KatexExpr latex="A_{cm(\text{SE})}" className="text-[12.5px]" /> closer to zero, improving noise rejection.
              </p>
            }
          />
        </div>
      </section>
      )}

      {/* 6. Common-Mode Rejection Ratio (CMRR) */}
      {activeSection === 't19-an-6' && (
      <section id="t19-an-6" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
            6. Common-Mode Rejection Ratio (CMRR)
          </h4>
          <span className="text-[11px] font-mono font-semibold text-purple-800 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded">
            Output: Single-Ended (VD2 to GND)
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <DerivationBoard
            heading="Deriving Single-Ended CMRR and Decibel Expression"
            subtitle="Objective: Quantify the ratio of desired differential gain to unwanted common-mode gain. Configuration: Single-ended output with finite RSS."
            steps={[
              {
                label: 'Start from the fundamental definition of CMRR.',
                equation: <KatexExpr latex="\text{CMRR} = \left|\frac{A_d}{A_{cm}}\right|" className="text-[15.5px] font-semibold" />,
                supportNote: 'A higher CMRR means stronger amplification of differential signals relative to common-mode noise.',
              },
              {
                label: 'Substitute single-ended differential and common-mode gains.',
                equation: <KatexExpr latex="\text{CMRR}_{(\text{SE})} = \frac{\frac{1}{2}g_m R_D}{\dfrac{g_m R_D}{1 + 2g_m R_{SS}}}" className="text-[14px] sm:text-[15px] font-semibold" />,
                supportNote: 'Both gains use the same drain resistor RD and transconductance gm.',
              },
              {
                label: 'Cancel gm RD and simplify.',
                equation: <KatexExpr latex="\text{CMRR}_{(\text{SE})} = \frac{1 + 2g_m R_{SS}}{2} = \frac{1}{2} + g_m R_{SS}" className="text-[15px] font-bold text-[#102a4c]" />,
                supportNote: 'For an ideal matched balanced output (Acm = 0), CMRR → ∞; mismatches limit it in real ICs.',
              },
              {
                label: 'Express CMRR in decibels (dB).',
                equation: <KatexExpr latex="\text{CMRR}_{\text{dB}} = 20\log_{10}(\text{CMRR})" className="text-[15px] font-semibold" />,
                supportNote: 'Industry op-amps typically achieve 80 dB to 120 dB of CMRR.',
              },
            ]}
            finalLabel="Single-Ended CMRR"
            finalExpression={
              <EqBox variant="final">
                <KatexExpr latex="\text{CMRR}_{(\text{SE})} = \frac{1}{2} + g_m R_{SS},\qquad \text{CMRR}_{\text{dB}} = 20\log_{10}(\text{CMRR})" className="text-[13.5px] sm:text-[14.5px] font-bold text-[#102a4c]" />
              </EqBox>
            }
            physicalInterpretation={
              <p>
                <strong>Physical significance:</strong> Notice that <KatexExpr latex="R_D" className="text-[12.5px]" /> cancels out completely—CMRR depends on the product <KatexExpr latex="g_m R_{SS}" className="text-[12.5px]" />. Designing a high-output-resistance tail current source is therefore the primary way to maximize common-mode rejection.
              </p>
            }
          />
        </div>
      </section>
      )}

      {/* 7. Input Resistance */}
      {activeSection === 't19-an-7' && (
      <section id="t19-an-7" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
            7. Input Resistance (<KatexExpr latex="R_{id}, R_{icm}" className="text-[15px]" />)
          </h4>
          <span className="text-[11px] font-mono font-semibold text-slate-700 bg-white border border-slate-300 px-2 py-0.5 rounded">
            Input Port: Gates G1 &amp; G2
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <DerivationBoard
            heading="Differential and Common-Mode Input Resistance"
            subtitle="Objective: Determine the low-frequency input resistance seen looking into the gate terminals. Condition: Matched MOSFETs in saturation, low-frequency operation."
            steps={[
              {
                label: 'Start from the fundamental definition of input resistance (Ohm’s law).',
                equation: <KatexExpr latex="R_{\text{in}} = \frac{v_{\text{in}}}{i_{\text{in}}}" className="text-[15px] font-semibold" />,
                supportNote: 'Each MOSFET gate is electrically insulated from the channel by a thin SiO2 oxide layer.',
              },
              {
                label: 'Evaluate gate currents at low frequencies.',
                equation: <KatexExpr latex="i_{g1} \approx 0, \qquad i_{g2} \approx 0" className="text-[14.5px] font-semibold" />,
                supportNote: 'Because DC and low-frequency leakage current through SiO2 is virtually zero, the gates draw negligible current.',
              },
              {
                label: 'Compute differential input resistance Rid (between G1 and G2).',
                equation: <KatexExpr latex="R_{id} = \frac{v_{id}}{i_{g1}} \to \infty" className="text-[15px] font-semibold" />,
                supportNote: 'Both balanced and unbalanced output configurations share the same insulated gate input port.',
              },
              {
                label: 'Compute common-mode input resistance Ricm (gates tied together to GND).',
                equation: <KatexExpr latex="R_{icm} = \frac{v_{cm}}{i_{g1} + i_{g2}} \to \infty" className="text-[15px] font-semibold" />,
                supportNote: 'At high frequencies, gate-source and gate-drain capacitances (Cgs, Cgd) lower the effective input impedance.',
              },
            ]}
            finalLabel="Low-Frequency Input Resistances"
            finalExpression={
              <EqBox variant="final">
                <KatexExpr latex="R_{id} \to \infty, \qquad R_{icm} \to \infty" className="text-[14px] sm:text-[15px] font-bold text-[#102a4c]" />
              </EqBox>
            }
            physicalInterpretation={
              <p>
                <strong>Physical significance:</strong> Virtually no current is drawn from the signal source, avoiding loading effects even when driven by high-impedance sensors or preceding high-gain stages.
              </p>
            }
          />
        </div>
      </section>
      )}

      {/* 8. Output Resistance */}
      {activeSection === 't19-an-8' && (
      <section id="t19-an-8" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
            8. Output Resistance (<KatexExpr latex="R_o" className="text-[15px]" />)
          </h4>
          <span className="text-[11px] font-mono font-semibold text-slate-700 bg-white border border-slate-300 px-2 py-0.5 rounded">
            Output Port: Balanced &amp; Single-Ended
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <DerivationBoard
            heading="Unbalanced and Balanced Output Resistance"
            subtitle="Objective: Find the Thevenin small-signal output resistance. Condition: Both input gates grounded (vg1 = vg2 = 0); node S is virtual AC ground in the differential half-circuit."
            steps={[
              {
                label: 'Apply the definition of output resistance with inputs set to zero.',
                equation: <KatexExpr latex="R_o = \left.\frac{v_{\text{test}}}{i_{\text{test}}}\right|_{v_{g1} = v_{g2} = 0}" className="text-[14.5px] font-semibold" />,
                supportNote: 'A test voltage vtest is applied at the output terminal(s) while independent inputs are deactivated.',
              },
              {
                label: 'Evaluate the unbalanced (single-ended) output resistance at drain D2.',
                equation: <KatexExpr latex="R_{o(\text{SE})} = R_D \parallel r_o \approx R_D \quad (\text{when } r_o \gg R_D)" className="text-[14px] sm:text-[15px] font-semibold" />,
                supportNote: 'With vgs2 = 0, the controlled source gm vgs2 vanishes, leaving drain resistor RD in parallel with channel resistance ro.',
              },
              {
                label: 'Evaluate the balanced (differential) output resistance between D1 and D2.',
                equation: <KatexExpr latex="R_{o(d)} = (R_D \parallel r_o) + (R_D \parallel r_o) = 2(R_D \parallel r_o) \approx 2R_D" className="text-[13.5px] sm:text-[14.5px] font-semibold" />,
                supportNote: 'The two identical half-circuit output resistances lie in series between drain terminals D1 and D2.',
              },
            ]}
            finalLabel="Output Resistances"
            finalExpression={
              <EqBox variant="final">
                <KatexExpr latex="R_{o(\text{SE})} = R_D \parallel r_o \approx R_D,\qquad R_{o(d)} = 2(R_D \parallel r_o) \approx 2R_D" className="text-[13px] sm:text-[14px] font-bold text-[#102a4c]" />
              </EqBox>
            }
            physicalInterpretation={
              <p>
                <strong>Physical significance:</strong> Output resistance determines how heavily a following stage or load resistor attenuates the amplified signal. The balanced output presents twice the source resistance of a single-ended output.
              </p>
            }
          />
        </div>
      </section>
      )}

      {/* Summary Formula Table */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200">
          <h4 className="text-base font-bold text-[#102a4c]">
            Performance Summary Table (All Configurations)
          </h4>
        </div>
        <div className="p-5 sm:p-6">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="px-4 py-2.5">Parameter</th>
                  <th className="px-4 py-2.5">Balanced Output (<KatexExpr latex="V_{D2}-V_{D1}" className="text-[12px]" />)</th>
                  <th className="px-4 py-2.5">Unbalanced Output (<KatexExpr latex="V_{D2}" className="text-[12px]" /> to GND)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr>
                  <td className="px-4 py-2 font-semibold text-[#102a4c]">Dual-Input Diff Gain</td>
                  <td className="px-4 py-2"><KatexExpr latex="g_m(R_D \parallel r_o) \approx g_m R_D" className="text-[12.5px]" /></td>
                  <td className="px-4 py-2"><KatexExpr latex="\pm \tfrac{1}{2}g_m(R_D \parallel r_o) \approx \pm \tfrac{1}{2}g_m R_D" className="text-[12.5px]" /></td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-semibold text-[#102a4c]">Single-Input Diff Gain</td>
                  <td className="px-4 py-2"><KatexExpr latex="g_m(R_D \parallel r_o) \approx g_m R_D" className="text-[12.5px]" /></td>
                  <td className="px-4 py-2"><KatexExpr latex="\pm \tfrac{1}{2}g_m(R_D \parallel r_o) \approx \pm \tfrac{1}{2}g_m R_D" className="text-[12.5px]" /></td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-semibold text-[#102a4c]">Common-Mode Gain (<KatexExpr latex="A_{cm}" className="text-[12px]" />)</td>
                  <td className="px-4 py-2"><KatexExpr latex="0" className="text-[12.5px]" /> (ideal matched pair)</td>
                  <td className="px-4 py-2"><KatexExpr latex="-g_m R_D/(1+2g_m R_{SS}) \approx -R_D/(2R_{SS})" className="text-[12.5px]" /></td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-semibold text-[#102a4c]">CMRR</td>
                  <td className="px-4 py-2"><KatexExpr latex="\infty" className="text-[12.5px]" /> (limited by mismatch)</td>
                  <td className="px-4 py-2"><KatexExpr latex="\tfrac{1}{2} + g_m R_{SS}" className="text-[12.5px]" /></td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-semibold text-[#102a4c]">Input Resistance</td>
                  <td className="px-4 py-2"><KatexExpr latex="R_{id} \to \infty,\; R_{icm} \to \infty" className="text-[12.5px]" /></td>
                  <td className="px-4 py-2"><KatexExpr latex="R_{id} \to \infty,\; R_{icm} \to \infty" className="text-[12.5px]" /></td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-semibold text-[#102a4c]">Output Resistance</td>
                  <td className="px-4 py-2"><KatexExpr latex="2(R_D \parallel r_o) \approx 2R_D" className="text-[12.5px]" /></td>
                  <td className="px-4 py-2"><KatexExpr latex="R_D \parallel r_o \approx R_D" className="text-[12.5px]" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Bridge to Topic 1.10 */}
      <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-1.5">
        <div className="text-xs font-semibold uppercase tracking-wide text-indigo-900 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" />
          Next Topic — 1.10 Small-Signal Operation of the MOS Differential Pair
        </div>
        <p className="text-sm text-slate-800 leading-relaxed">
          With the complete structure, operating regimes, and performance formulas established, Topic 1.10 explores the detailed small-signal equivalent circuit and design trade-offs of the MOS differential pair.
        </p>
      </div>
    </div>
  );
};
