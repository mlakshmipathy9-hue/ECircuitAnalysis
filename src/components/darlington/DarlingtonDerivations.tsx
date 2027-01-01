import React, { useState } from 'react';
import { DerivationBoard, Eq, EqBox, Frac } from '../DerivationBoard';
import { MathFormula, RichMathText } from '../MathFormula';

/**
 * 9-step mathematical teaching sequence for Topic 1.8 Darlington Pair.
 * Symbols are defined immediately where they first appear and assumptions
 * are stated inline inside each relevant derivation — without extra summary,
 * dictionary, or worked-example cards.
 */

const DERIVATION_TABS: { step: number; id: string; label: string }[] = [
  { step: 1, id: 't18-d1', label: '1. Transistor Currents' },
  { step: 2, id: 't18-d2', label: '2. IE1 = IB2 Link' },
  { step: 3, id: 't18-d3', label: '3. Gain βD' },
  { step: 4, id: 't18-d4', label: '4. DC Point & VBE' },
  { step: 5, id: 't18-d5', label: '5. Rib2 (Q2)' },
  { step: 6, id: 't18-d6', label: '6. Rib1 (Q1)' },
  { step: 7, id: 't18-d7', label: '7. Overall Ri' },
  { step: 8, id: 't18-d8', label: '8. Output Ro' },
  { step: 9, id: 't18-d9', label: '9. Gain Av' },
];

export const DarlingtonDerivations: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(1);

  return (
    <div className="space-y-5">
      {/* Derivation step selector tabs */}
      <div
        className="flex flex-wrap gap-1.5"
        role="tablist"
        aria-label="Darlington pair mathematical derivation steps"
      >
        {DERIVATION_TABS.map((tab) => {
          const isActive = activeStep === tab.step;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={tab.id}
              onClick={() => setActiveStep(tab.step)}
              className={`px-2.5 py-1.5 rounded border text-[11px] font-mono font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-[#102a4c] text-white border-[#102a4c] shadow-xs'
                  : 'border-slate-300 bg-white text-[#102a4c] hover:bg-[#eef3f9] hover:border-[#1b3f73]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. Individual transistor current relationships */}
      {activeStep === 1 && (
      <div id="t18-d1" role="tabpanel" className="scroll-mt-20 space-y-2">
        <p className="text-sm text-slate-700 leading-relaxed">
          <RichMathText
            text="Before combining `Q1` and `Q2`, recall how each NPN transistor operates on its own in the forward-active region (`VCE > VCE(sat)`): a small base current (`IB1`, `IB2` for DC; `ib1`, `ib2` for AC) controls a collector current (`IC1`, `IC2`; `ic1`, `ic2`) multiplied by its current gain (`β1`, `β2`, assuming `β(DC) ≈ β(AC)`), and both leave together through the emitter (`IE1`, `IE2`; `ie1`, `ie2`)."
            inline
          />
        </p>
        <DerivationBoard
          heading="1. Individual Transistor Current Relationships"
          subtitle="DC and AC small-signal current laws for Q1 and Q2 separately"
          steps={[
            {
              label: 'Current relationships for driver transistor Q1 (DC)',
              equation: (
                <div className="flex flex-col items-center gap-1">
                  <Eq expr="IC1 = β1 · IB1" />
                  <Eq expr="IE1 = IB1 + IC1 = (β1 + 1) · IB1" />
                </div>
              ),
              supportTitle: 'KCL inside Q1',
              supportNote: 'β1 is Q1’s current gain; IB1, IC1, and IE1 are its DC base, collector, and emitter currents.',
            },
            {
              label: 'Current relationships for output transistor Q2 (DC)',
              equation: (
                <div className="flex flex-col items-center gap-1">
                  <Eq expr="IC2 = β2 · IB2" />
                  <Eq expr="IE2 = IB2 + IC2 = (β2 + 1) · IB2" />
                </div>
              ),
              supportTitle: 'KCL inside Q2',
              supportNote: 'β2 is Q2’s current gain; IB2, IC2, and IE2 are its DC base, collector, and emitter currents.',
            },
            {
              label: 'Matching AC small-signal relationships',
              equation: (
                <div className="flex flex-col items-center gap-1">
                  <Eq expr="ic1 = β1 · ib1" />
                  <Eq expr="ie1 = (β1 + 1) · ib1" />
                  <Eq expr="ic2 = β2 · ib2" />
                  <Eq expr="ie2 = (β2 + 1) · ib2" />
                </div>
              ),
              supportTitle: 'Active-region AC law',
              supportNote: 'Lowercase ib1, ic1, ie1 and ib2, ic2, ie2 represent small-signal AC variations around the DC Q-point.',
            },
          ]}
          finalExpression={
            <EqBox variant="final">
              <div className="flex flex-col items-center gap-1">
                <Eq expr="IC1 = β1·IB1" />
                <Eq expr="IE1 = (β1 + 1)·IB1" />
                <Eq expr="IC2 = β2·IB2" />
                <Eq expr="IE2 = (β2 + 1)·IB2" />
              </div>
            </EqBox>
          }
          physicalInterpretation={
            <p>Each BJT acts as a current amplifier: a small base current controls a collector current <MathFormula formula="β1" /> (for <MathFormula formula="Q1" />) or <MathFormula formula="β2" /> (for <MathFormula formula="Q2" />) times larger, and the emitter carries the sum of both.</p>
          }
        />
      </div>
      )}

      {/* 2. Q1 emitter current and Q2 base current relationship */}
      {activeStep === 2 && (
      <div id="t18-d2" role="tabpanel" className="scroll-mt-20 space-y-2">
        <p className="text-sm text-slate-700 leading-relaxed">
          <RichMathText
            text="A direct wire joins `Q1`’s emitter (`E1`) straight to `Q2`’s base (`B2`) with no external resistor or capacitor at that node. Assuming no bleeder resistor shunts `B2` to `E2`, all current leaving `E1` enters `B2`."
            inline
          />
        </p>
        <DerivationBoard
          heading="2. Q1 Emitter Current and Q2 Base Current Relationship"
          subtitle="Direct wire connection at node E1 = B2 (Stages 2–6)"
          steps={[
            {
              label: 'Apply KCL at the direct interstage node E1 = B2',
              equation: (
                <div className="flex flex-col items-center gap-1">
                  <Eq expr="IE1 = IB2   (DC)" />
                  <Eq expr="ie1 = ib2   (AC)" />
                </div>
              ),
              supportTitle: 'Single unbroken wire',
              supportNote: 'If a practical speed-up bleeder resistor is added from B2 to E2, a small fraction of IE1 bypasses Q2’s base.',
            },
            {
              label: 'Substitute IE1 = (β1 + 1)·IB1 into Q2’s emitter equation',
              equation: <Eq expr="IE2 = (β2 + 1) · IB2 = (β2 + 1) · (β1 + 1) · IB1" />,
              supportTitle: 'Matching AC form',
              supportEquations: [
                <Eq key="a" expr="ie2 = (β1 + 1)(β2 + 1) · ib1" />,
              ],
            },
          ]}
          finalExpression={
            <EqBox variant="final">
              <Eq expr="IB2 = IE1 = (β1 + 1)·IB1   ⇒   IE2 = (β1 + 1)(β2 + 1)·IB1" />
            </EqBox>
          }
          physicalInterpretation={
            <p>Because <MathFormula formula="Q1" />’s entire emitter output drives <MathFormula formula="Q2" />’s base, the two current-amplification stages multiply in cascade rather than adding.</p>
          }
        />
      </div>
      )}

      {/* 3. Composite current gain */}
      {activeStep === 3 && (
      <div id="t18-d3" role="tabpanel" className="scroll-mt-20 space-y-2">
        <p className="text-sm text-slate-700 leading-relaxed">
          <RichMathText
            text="Viewed from outside, the Darlington pair behaves like a single composite transistor with base `B1`, shared collector `C1 = C2` carrying total current `IC(total) = IC1 + IC2` (or AC `ic(total) = ic1 + ic2`), and emitter `E2`. Its composite current gain `βD` is the ratio of total collector current to input base current."
            inline
          />
        </p>
        <DerivationBoard
          heading="3. Composite Current Gain — βD"
          subtitle="Treating the tied-collector pair (C1 = C2) as one Super-BJT"
          steps={[
            {
              label: 'Start with the definition of composite current gain βD',
              equation: (
                <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                  <Eq expr="βD = " />
                  <Frac num={<Eq expr="IC(total)" />} den={<Eq expr="IB1" />} />
                  <Eq expr=" = " />
                  <Frac num={<Eq expr="IC1 + IC2" />} den={<Eq expr="IB1" />} />
                </span>
              ),
              supportTitle: 'Shared collector bus',
              supportNote: 'Both collectors tie to the same node, so IC1 and IC2 add (leakage current ICBO1 neglected).',
            },
            {
              label: 'Express IC1 and IC2 in terms of IB1',
              equation: (
                <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                  <Eq expr="βD = " />
                  <Frac num={<Eq expr="β1·IB1 + β2·(β1 + 1)·IB1" />} den={<Eq expr="IB1" />} />
                </span>
              ),
              supportTitle: 'From Steps 1 & 2',
              supportEquations: [
                <Eq key="a" expr="IC1 = β1·IB1" />,
                <Eq key="b" expr="IC2 = β2·IB2 = β2·(β1 + 1)·IB1" />,
              ],
            },
            {
              label: 'Cancel IB1 and expand the product',
              equation: <Eq expr="βD = β1 + β1·β2 + β2 = β1·β2 + β1 + β2" />,
              supportTitle: 'High-β approximation',
              supportNote: 'When β1 ≫ 1 and β2 ≫ 1 (typically ≥ 40), the product β1·β2 dominates β1 + β2.',
            },
          ]}
          finalExpression={
            <EqBox variant="final">
              <Eq expr="βD = β1·β2 + β1 + β2 ≈ β1·β2" />
            </EqBox>
          }
          physicalInterpretation={
            <p>Two standard BJTs combine into a composite device whose current gain scales as the product <MathFormula formula="β1·β2" />, allowing microamp input currents at <MathFormula formula="B1" /> to control milliamp output currents at <MathFormula formula="E2" />. The identical relation holds for AC (<MathFormula formula="ic(total) = βD·ib1" />).</p>
          }
        />
      </div>
      )}

      {/* 4. DC operating point and two base–emitter junction drops */}
      {activeStep === 4 && (
      <div id="t18-d4" role="tabpanel" className="scroll-mt-20 space-y-2">
        <p className="text-sm text-slate-700 leading-relaxed">
          <RichMathText
            text="To turn the pair ON, the base voltage `VB1` must forward-bias two silicon base–emitter junctions (`VBE1` and `VBE2`, each about `0.7 V` for active-region silicon BJTs) in series before setting the emitter voltage `VE2` across `RE`. Supply `VCC` must be high enough to keep both `Q1` and `Q2` out of saturation."
            inline
          />
        </p>
        <DerivationBoard
          heading="4. DC Operating Point & Two Base–Emitter Junction Drops"
          subtitle="Using the Stage 4 DC equivalent circuit (CC1 and CC2 open)"
          steps={[
            {
              label: 'Find the Thévenin equivalent (VTh, RB) of bias divider R1–R2',
              equation: (
                <div className="flex flex-col items-center gap-1.5">
                  <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                    <Eq expr="VTh = VCC · " />
                    <Frac num={<Eq expr="R2" />} den={<Eq expr="R1 + R2" />} />
                  </span>
                  <Eq expr="RB = R1 ∥ R2" />
                </div>
              ),
              supportTitle: 'Input bias network',
              supportNote: 'VTh is the open-circuit divider voltage and RB is the equivalent parallel bias resistance.',
            },
            {
              label: 'Apply KVL from VTh through B1, E1=B2, E2, and RE to ground',
              equation: <Eq expr="VTh = IB1·RB + VBE1 + VBE2 + IE2·RE" />,
              supportTitle: 'Two junctions in series',
              supportEquations: [
                <Eq key="a" expr="VBE(total) = VBE1 + VBE2 ≈ 0.7 + 0.7 = 1.4 V" />,
              ],
            },
            {
              label: 'Substitute IE2 = (β1 + 1)(β2 + 1)·IB1 and solve for IB1',
              equation: (
                <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                  <Eq expr="IB1 = " />
                  <Frac
                    num={<Eq expr="VTh − (VBE1 + VBE2)" />}
                    den={<Eq expr="RB + (β1 + 1)(β2 + 1)·RE" />}
                  />
                </span>
              ),
              supportTitle: 'Exact DC base current',
              supportEquations: [
                <Eq key="a" expr="VB1 = VTh − IB1·RB ≈ VTh" />,
              ],
              supportNote: 'Because (β1 + 1)(β2 + 1)·RE is very large, IB1 is tiny.',
            },
            {
              label: 'Compute DC emitter voltage VE2 and current IE2 (VT = 26 mV at 300 K)',
              equation: (
                <div className="flex flex-col items-center gap-1.5">
                  <Eq expr="VE2 = VB1 − 1.4 V" />
                  <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                    <Eq expr="IE2 = " />
                    <Frac num={<Eq expr="VE2" />} den={<Eq expr="RE" />} />
                  </span>
                </div>
              ),
              supportTitle: 'Small-signal parameters',
              supportEquations: [
                <span key="r2" className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                  <Eq expr="re2 = " />
                  <Frac num={<Eq expr="VT" />} den={<Eq expr="IE2" />} compact />
                </span>,
                <Eq key="a" expr="IE1 = IE2 / (β2 + 1)" />,
                <Eq key="b" expr="re1 = VT / IE1 = (β2 + 1)·re2" />,
                <Eq key="c" expr="rπ1 = (β1 + 1)·re1" />,
                <Eq key="d" expr="rπ2 = (β2 + 1)·re2" />,
              ],
            },
          ]}
          finalExpression={
            <EqBox variant="final">
              <div className="flex flex-col items-center gap-1">
                <Eq expr="VBE(total) = VBE1 + VBE2 ≈ 1.4 V" />
                <Eq expr="re1 = (β2 + 1)·re2" />
              </div>
            </EqBox>
          }
          physicalInterpretation={
            <p>The trade-off for ultra-high gain is a doubled DC base–emitter threshold (<MathFormula formula="1.4 V" />). Also, because <MathFormula formula="Q1" /> operates at <MathFormula formula="(β2+1)×" /> lower DC current than <MathFormula formula="Q2" />, its small-signal emitter resistance <MathFormula formula="re1" /> is <MathFormula formula="(β2+1)×" /> larger than <MathFormula formula="re2" />.</p>
          }
        />
      </div>
      )}

      {/* 5. Input resistance looking into Q2 */}
      {activeStep === 5 && (
      <div id="t18-d5" role="tabpanel" className="scroll-mt-20 space-y-2">
        <p className="text-sm text-slate-700 leading-relaxed">
          <RichMathText
            text="In the midband AC small-signal model (Stage 6, coupling capacitors shorted and Early effect neglected so `ro2 → ∞`), define `R'E = RE ∥ RL` as the total AC emitter load of `Q2`. Because `ie2 = (β2 + 1)·ib2`, any resistance in `Q2`’s emitter looks `(β2 + 1)` times larger when viewed from base `B2` as `Rib2`."
            inline
          />
        </p>
        <DerivationBoard
          heading="5. Input Resistance Looking Into Q2 — Rib2"
          subtitle="First impedance reflection (from E2 back to B2 in Stage 6)"
          steps={[
            {
              label: 'Write KVL from Q2’s base (B2) to AC ground through re2 and R\'E',
              equation: <Eq expr="vb2 = ie2·re2 + ie2·R'E = ie2·(re2 + R'E)" />,
              supportTitle: 'Stage 6 Q2 T-model',
              supportEquations: [<Eq key="a" expr="R'E = RE ∥ RL" />],
            },
            {
              label: 'Divide base AC voltage vb2 by base AC current ib2',
              equation: (
                <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                  <Eq expr="Rib2 = " />
                  <Frac num={<Eq expr="vb2" />} den={<Eq expr="ib2" />} />
                  <Eq expr=" = " />
                  <Frac num={<Eq expr="(β2 + 1)·ib2·(re2 + R'E)" />} den={<Eq expr="ib2" />} />
                </span>
              ),
              supportTitle: 'Current relation for Q2',
              supportEquations: [
                <Eq key="a" expr="ie2 = (β2 + 1)·ib2" />,
              ],
              supportNote: 'Rib2 is the AC input resistance looking into Q2’s base terminal B2.',
            },
            {
              label: 'Write the equivalent hybrid-π form of Rib2',
              equation: <Eq expr="Rib2 = rπ2 + (β2 + 1)·R'E = (β2 + 1)·(re2 + R'E)" />,
              supportTitle: 'Both forms are identical',
              supportEquations: [
                <Eq key="a" expr="rπ2 = (β2 + 1)·re2" />,
              ],
              supportNote: 'rπ2 is Q2’s base–emitter AC resistance.',
            },
          ]}
          finalExpression={
            <EqBox variant="final">
              <Eq expr="Rib2 = (β2 + 1)·(re2 + R'E) = rπ2 + (β2 + 1)·R'E" />
            </EqBox>
          }
          physicalInterpretation={
            <p>Even a modest emitter load <MathFormula formula="R'E" /> is stepped up by <MathFormula formula="(β2 + 1)" /> when viewed from <MathFormula formula="B2" />, and this reflected resistance <MathFormula formula="Rib2" /> becomes the emitter load connected directly to <MathFormula formula="Q1" />’s emitter <MathFormula formula="E1" />.</p>
          }
        />
      </div>
      )}

      {/* 6. Input resistance looking into Q1 */}
      {activeStep === 6 && (
      <div id="t18-d6" role="tabpanel" className="scroll-mt-20 space-y-2">
        <p className="text-sm text-slate-700 leading-relaxed">
          <RichMathText
            text="Looking into `Q1`’s base `B1`, define `Rib1` as the input resistance of the two-transistor pair. Since `Q1` sees `Rib2` directly at its emitter `E1 = B2` (assuming `ro1 → ∞`), `Q1` applies the exact same `(β1 + 1)` reflection a second time."
            inline
          />
        </p>
        <DerivationBoard
          heading="6. Input Resistance Looking Into Q1 — Rib1"
          subtitle="Second impedance reflection (from E1 = B2 back to B1 in Stage 6)"
          steps={[
            {
              label: 'Recognize that Rib2 sits directly on Q1’s emitter (E1 = B2)',
              equation: <Eq expr="vi = ie1·re1 + ie1·Rib2 = ie1·(re1 + Rib2)" />,
              supportTitle: 'Stage 6 Q1 T-model KVL',
              supportNote: 'vi is the AC input voltage applied at node B1 with respect to AC ground.',
            },
            {
              label: 'Divide vi by ib1 using ie1 = (β1 + 1)·ib1',
              equation: (
                <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                  <Eq expr="Rib1 = " />
                  <Frac num={<Eq expr="vi" />} den={<Eq expr="ib1" />} />
                  <Eq expr=" = (β1 + 1)·(re1 + Rib2) = rπ1 + (β1 + 1)·Rib2" />
                </span>
              ),
              supportTitle: 'Double reflection rule',
              supportEquations: [
                <Eq key="a" expr="rπ1 = (β1 + 1)·re1" />,
              ],
              supportNote: 'rπ1 is Q1’s base–emitter AC resistance; every ohm at E1 multiplies again by (β1 + 1).',
            },
            {
              label: 'Substitute Rib2 = (β2 + 1)·(re2 + R\'E) and simplify',
              equation: (
                <Eq expr="Rib1 = (β1 + 1)·[re1 + (β2 + 1)(re2 + R'E)] ≈ β1·β2·R'E" />
              ),
              supportTitle: 'High-β, R\'E ≫ re2',
              supportEquations: [
                <Eq key="a" expr="rπD ≈ 2·β1·β2·re2" />,
              ],
              supportNote: 'Holds when β1, β2 ≫ 1 and R\'E ≫ re2. Setting R\'E = 0 gives rπD (Stage 7).',
            },
          ]}
          finalExpression={
            <EqBox variant="final">
              <Eq expr="Rib1 = (β1 + 1)·(re1 + Rib2) ≈ β1·β2·R'E" />
            </EqBox>
          }
          physicalInterpretation={
            <p>Reflecting <MathFormula formula="R'E" /> across two cascaded emitter followers scales it by roughly <MathFormula formula="β1·β2" /> instead of just <MathFormula formula="β2" />, giving the Darlington pair a very high intrinsic input resistance.</p>
          }
        />
      </div>
      )}

      {/* 7. Overall input resistance */}
      {activeStep === 7 && (
      <div id="t18-d7" role="tabpanel" className="scroll-mt-20 space-y-2">
        <p className="text-sm text-slate-700 leading-relaxed">
          <RichMathText
            text="In the complete AC circuit (Stages 5 and 7), external bias resistance `RB = R1 ∥ R2` connects directly from `B1` to AC ground in parallel with `Rib1`. Their parallel combination gives the stage’s overall input resistance `Ri` seen by the signal source."
            inline
          />
        </p>
        <DerivationBoard
          heading="7. Overall Input Resistance — Ri"
          subtitle="Re-attaching RB = R1 ∥ R2 in parallel at input node B1 (Stage 7)"
          steps={[
            {
              label: 'Combine the two parallel AC paths from B1 to AC ground',
              equation: <Eq expr="Ri = RB ∥ Rib1 = (R1 ∥ R2) ∥ Rib1" />,
              supportTitle: 'Input port KCL',
              supportNote: 'AC input current splits between the bias network RB and Q1’s base (Rib1).',
            },
            {
              label: 'Evaluate the practical limit when RB ≪ Rib1',
              equation: <Eq expr="If  RB ≪ Rib1   ⇒   Ri ≈ RB" />,
              supportTitle: 'Bias-divider ceiling',
              supportNote: 'Because parallel resistance is smaller than the smallest branch, small R1 and R2 limit Ri.',
            },
          ]}
          finalExpression={
            <EqBox variant="final">
              <Eq expr="Ri = RB ∥ Rib1" />
            </EqBox>
          }
          physicalInterpretation={
            <p>Although <MathFormula formula="Rib1" /> is typically in the mega-ohm range, <MathFormula formula="RB" /> often sets the practical ceiling on <MathFormula formula="Ri" /> unless large bias resistors or bootstrapping are used.</p>
          }
        />
      </div>
      )}

      {/* 8. Output resistance */}
      {activeStep === 8 && (
      <div id="t18-d8" role="tabpanel" className="scroll-mt-20 space-y-2">
        <p className="text-sm text-slate-700 leading-relaxed">
          <RichMathText
            text="To find output resistance `Ro`, set the independent AC source to zero (`vi = 0`) and remove external load `RL`, then look back into emitter `E2`. Moving from base to emitter reverses impedance reflection: the source-side resistance `R'B = Rsig ∥ RB` (where `Rsig` is the source internal resistance) is divided by `(β1 + 1)` across `Q1`, and divided again by `(β2 + 1)` across `Q2`."
            inline
          />
        </p>
        <DerivationBoard
          heading="8. Output Resistance — Ro"
          subtitle="Looking back into emitter E2 with vi = 0 and RL removed (reverse reflection)"
          steps={[
            {
              label: 'Set the AC source to zero and find total resistance at B1',
              equation: <Eq expr="R'B = Rsig ∥ RB" />,
              supportTitle: 'Source-side resistance',
              supportNote: 'Both Rsig and RB tie node B1 to AC ground when vi = 0 (assuming ro1, ro2 → ∞).',
            },
            {
              label: 'Find resistance Ro1 looking into Q1’s emitter (E1)',
              equation: (
                <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                  <Eq expr="Ro1 = re1 + " />
                  <Frac num={<Eq expr="R'B" />} den={<Eq expr="β1 + 1" />} />
                </span>
              ),
              supportTitle: 'First step-down',
              supportNote: 'Reflecting from base B1 to emitter E1 divides R\'B by (β1 + 1).',
            },
            {
              label: 'Find resistance Ro(Q2) looking into Q2’s emitter (E2)',
              equation: (
                <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                  <Eq expr="Ro(Q2) = re2 + " />
                  <Frac num={<Eq expr="Ro1" />} den={<Eq expr="β2 + 1" />} />
                  <Eq expr=" = re2 + " />
                  <Frac
                    num={<Eq expr="re1 + R'B / (β1 + 1)" />}
                    den={<Eq expr="β2 + 1" />}
                  />
                </span>
              ),
              supportTitle: 'Emitter-resistance identity',
              supportEquations: [
                <Eq key="a" expr="re1 / (β2 + 1) = re2" />,
                <Eq key="b" expr="Ro(Q2) ≈ 2·re2 + R'B / [(β1 + 1)(β2 + 1)]" />,
              ],
            },
            {
              label: 'Combine in parallel with external emitter resistor RE',
              equation: <Eq expr="Ro = RE ∥ Ro(Q2) ≈ 2·re2 + Rsig / (β1·β2)" />,
              supportTitle: 'High-β approximation',
              supportNote: 'Simplified form applies when β1, β2 ≫ 1, RB ≫ Rsig, and RE ≫ Ro(Q2).',
            },
          ]}
          finalExpression={
            <EqBox variant="final">
              <span className="inline-flex items-center">
                <Eq expr="Ro = RE ∥ [ re2 + " />
                <Frac
                  num={<Eq expr="re1 + (Rsig ∥ RB) / (β1 + 1)" />}
                  den={<Eq expr="β2 + 1" />}
                />
                <Eq expr=" ]" />
              </span>
            </EqBox>
          }
          physicalInterpretation={
            <p>Double division by <MathFormula formula="(β1+1)(β2+1)" /> shrinks even a large source resistance <MathFormula formula="Rsig" /> down to a very low output impedance <MathFormula formula="Ro" />, enabling the stage to drive low-impedance loads effectively.</p>
          }
        />
      </div>
      )}

      {/* 9. Voltage gain */}
      {activeStep === 9 && (
      <div id="t18-d9" role="tabpanel" className="scroll-mt-20 space-y-2">
        <p className="text-sm text-slate-700 leading-relaxed">
          <RichMathText
            text="The midband voltage gain `Av = vo / vi` compares the AC output voltage `vo` at `E2` to the AC input voltage `vi` at `B1` (with coupling capacitors shorted and `ro1, ro2 → ∞`). The input voltage divides across both small-signal base–emitter drops (`vbe1 = ie1·re1` and `vbe2 = ie2·re2`) plus the load `R'E`."
            inline
          />
        </p>
        <DerivationBoard
          heading="9. Midband Voltage Gain — Av = vo / vi"
          subtitle="Non-inverting voltage divider through both base–emitter junctions to R'E"
          steps={[
            {
              label: 'Write KVL from B1 (vi) to AC ground',
              equation: <Eq expr="vi = ie1·re1 + ie2·re2 + ie2·R'E" />,
              supportTitle: 'Output voltage',
              supportEquations: [
                <Eq key="a" expr="vo = ie2·R'E" />,
              ],
              supportNote: 'Input voltage equals the sum of vbe1, vbe2, and vo across R\'E.',
            },
            {
              label: 'Substitute the Darlington emitter-resistance identity',
              equation: (
                <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                  <Eq expr="ie1·re1 = " />
                  <Frac num={<Eq expr="ie2" />} den={<Eq expr="β2 + 1" />} />
                  <Eq expr=" · (β2 + 1)·re2 = ie2·re2" />
                </span>
              ),
              supportTitle: 'Equal AC junction drops',
              supportEquations: [
                <Eq key="a" expr="ie1 = ie2 / (β2 + 1)" />,
                <Eq key="b" expr="re1 = (β2 + 1)·re2" />,
              ],
              supportNote: 'Both transistors share the exact same AC vbe drop.',
            },
            {
              label: 'Substitute ie1·re1 = ie2·re2 into vi and simplify',
              equation: <Eq expr="vi = ie2·(re2 + re2 + R'E) = ie2·(2·re2 + R'E)" />,
              supportTitle: 'Two emitter resistances',
              supportNote: 'The combined internal series resistance is 2·re2 (twice that of a single CC stage).',
            },
            {
              label: 'Take the ratio vo / vi (cancel ie2)',
              equation: (
                <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                  <Eq expr="Av = " />
                  <Frac num={<Eq expr="vo" />} den={<Eq expr="vi" />} />
                  <Eq expr=" = " />
                  <Frac num={<Eq expr="ie2 · R'E" />} den={<Eq expr="ie2 · (2·re2 + R'E)" />} />
                  <Eq expr=" = " />
                  <Frac num={<Eq expr="R'E" />} den={<Eq expr="2·re2 + R'E" />} />
                </span>
              ),
              supportTitle: 'Source-loaded form',
              supportEquations: [
                <Eq key="a" expr="vo / vs = [Ri / (Rsig + Ri)] · Av  (vs = open-circuit source)" />,
                <Eq key="b" expr="Also Av = Av1·Av2 = [Rib2/(re1+Rib2)]·[R'E/(re2+R'E)]" />,
              ],
            },
          ]}
          finalExpression={
            <EqBox variant="final">
              <span className="inline-flex items-center">
                <Eq expr="Av = " />
                <Frac num={<Eq expr="vo" />} den={<Eq expr="vi" />} />
                <Eq expr=" = " />
                <Frac num={<Eq expr="R'E" />} den={<Eq expr="2·re2 + R'E" />} />
                <Eq expr=" ≈ +1  (0°)" />
              </span>
            </EqBox>
          }
          physicalInterpretation={
            <p>Whenever <MathFormula formula="R'E ≫ 2·re2" />, the output voltage closely follows the input voltage with <MathFormula formula="0°" /> phase shift (<MathFormula formula="Av ≈ +1" />), delivering high current and power gain rather than voltage amplification.</p>
          }
        />
      </div>
      )}
    </div>
  );
};
