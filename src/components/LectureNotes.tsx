import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ArrowRight, Compass } from 'lucide-react';
import { MathFormula, RichMathText } from './MathFormula';
import { CascodeDiagram } from './CircuitSchematics';
import { TabId } from '../types/eca';

interface LectureModule {
  id: string;
  index: string;
  title: string;
  summary: string;
  keyEquations: string[];
  sections: {
    heading: string;
    body: string;
  }[];
  hasShrinkageTable?: boolean;
  hasCascodeDiagram?: boolean;
}

const LECTURE_MODULES: LectureModule[] = [
  {
    id: 'm1',
    index: '01',
    title: 'Motivation for Cascading & The Inter-Stage Loading Effect',
    summary:
      'Why a single transistor stage rarely satisfies simultaneous gain and impedance targets, and how Stage 2 input resistance loads Stage 1.',
    keyEquations: [
      "R'L1 = RC1 ∥ Ri2 = (RC1 · Ri2) / (RC1 + Ri2)",
      "Av1(loaded) = −gm1 · R'L1 = −gm1 · (RC1 ∥ Ri2)",
      'Av(total) = Av1(loaded) × Av2',
    ],
    sections: [
      {
        heading: 'Why Cascade Multiple Amplifier Stages?',
        body: 'Practical electronic systems (sensor front-ends, audio preamplifiers, RF receivers) frequently demand voltage gains of `60–100 dB` (`10³` to `10⁵ V/V`) alongside high input impedance to avoid loading the signal source and low output impedance to drive heavy loads. A single BJT or MOSFET stage cannot achieve all three simultaneously—so engineers connect stages in series (**cascading**), often pairing a high-`Ri` input stage, high-gain CE intermediate stages, and a low-`Ro` CC output buffer.',
      },
      {
        heading: 'The Inter-Stage Loading Effect',
        body: "When Stage 1 feeds Stage 2, the input resistance of Stage 2 (`Ri2 = RB2 ∥ rπ2`) appears directly in parallel with Stage 1’s collector resistor `RC1` at midband AC frequencies. Because parallel combination always produces a smaller resistance than the smallest branch (`R'L1 < RC1` and `R'L1 < Ri2`), Stage 1’s voltage gain drops below its unloaded value `−gm1·RC1`. **Critical mistake to avoid:** never multiply unloaded individual stage gains!",
      },
    ],
  },
  {
    id: 'm2',
    index: '02',
    title: 'Coupling Techniques (RC, Transformer, and Direct)',
    summary:
      'Comparing how AC signals transfer between stages while managing DC bias point isolation, impedance matching, and IC integration.',
    keyEquations: [
      'XC = 1 / (2πf·CC)   (RC Coupling)',
      "R'L = (N1 / N2)² · RL = a² · RL   (Transformer Impedance Reflection)",
    ],
    sections: [
      {
        heading: '1. RC Coupling (Capacitive Coupling)',
        body: 'A series coupling capacitor `CC` blocks DC voltage between Stage 1’s collector and Stage 2’s base, ensuring each stage’s Q-point remains completely independent. Compact, inexpensive, and provides flat audio midband response, though it cannot amplify DC signals and suffers low-frequency roll-off when `XC` grows significant.',
      },
      {
        heading: '2. Transformer Coupling',
        body: "Uses a mutually coupled inductor pair to transfer AC energy magnetically while maintaining complete galvanic DC isolation. By selecting the turns ratio `a = N1/N2`, engineers reflect a low load resistance (like an `8 Ω` speaker or RF antenna) up to a high effective collector impedance `R'L = a²·RL` for **maximum power transfer**. Bulky, costly, and unsuitable for monolithic ICs.",
      },
      {
        heading: '3. Direct Coupling (DC Coupling)',
        body: 'Eliminates all coupling capacitors and transformers by wiring Stage 1’s output directly to Stage 2’s input. Essential for amplifying DC and ultra-low-frequency signals (strain gauges, thermocouples, operational amplifiers) and ideal for silicon IC fabrication—at the expense of interdependent DC biasing and thermal drift amplification.',
      },
    ],
  },
  {
    id: 'm3',
    index: '03',
    title: '2-Stage RC-Coupled BJT Amplifier Small-Signal Analysis',
    summary:
      'Step-by-step hybrid-π equivalent circuit analysis for midband input impedance, loaded stage gains, phase shift, and overall decibel gain.',
    keyEquations: [
      'Ri1 = R11 ∥ R12 ∥ rπ1   |   Ri2 = R21 ∥ R22 ∥ rπ2',
      'Av2 = −gm2 · (RC2 ∥ RL)   |   Av1 = −gm1 · (RC1 ∥ Ri2)',
      'Av(total) = Av1 · Av2 = (+gm1 · gm2)(RC1 ∥ Ri2)(RC2 ∥ RL)',
    ],
    sections: [
      {
        heading: 'Midband Small-Signal Modeling',
        body: 'At midband frequencies, all coupling capacitors (`CC1, CC2, CC3`) and emitter bypass capacitors (`CE1, CE2`) act as AC shorts, while internal transistor capacitances (`Cπ, Cµ`) remain open circuits. Replacing both BJTs with their hybrid-π models reveals two cascaded dependent current sources (`gm1·vπ1` and `gm2·vπ2`).',
      },
      {
        heading: 'Net Phase Shift & Decibel Addition',
        body: "Each Common-Emitter stage introduces a `180°` phase inversion (negative sign in `Av = −gm·R'L`). Cascading **two** CE stages produces `180° + 180° = 360° ≡ 0°`—so the overall 2-stage CE-CE amplifier is **non-inverting** (`Av > 0`). In decibels, overall gain simplifies to direct addition: `Av(dB) = Av1(dB) + Av2(dB)`.",
      },
      {
        heading: 'Quick Worked Example',
        body: "Suppose `gm1 = gm2 = 80 mA/V`, `RC1 = 4.7 kΩ`, `Ri2 = 2.2 kΩ`, and `Av2 = −40`. Working backwards: `R'L1 = 4.7 kΩ ∥ 2.2 kΩ = 1.498 kΩ`. Thus `Av1 = −80 mS × 1.498 kΩ = −119.9`. Overall gain is `Av = (−119.9)(−40) = +4795 V/V`, or `20·log10(4795) = 73.6 dB`.",
      },
    ],
  },
  {
    id: 'm4',
    index: '04',
    title: 'Frequency Response & Bandwidth Shrinkage',
    summary:
      'Why cascading stages increases overall gain but forces the lower cutoff frequency upward and upper cutoff frequency downward.',
    keyEquations: [
      'fL(n) = fL1 / √(2^(1/n) − 1)   |   fH(n) = fH1 · √(2^(1/n) − 1)',
      'BWn = fH(n) − fL(n) ≈ fH(n)   (when fH ≫ fL)',
    ],
    sections: [
      {
        heading: 'Physical Mechanism of Bandwidth Shrinkage',
        body: 'A single stage defines its `−3 dB` cutoff frequencies (`fL1` and `fH1`) where gain falls to `1/√2 = 0.707` of midband. When `n` identical non-interacting stages are cascaded, at `fH1` each stage drops by `−3 dB`, causing the overall cascade to drop by `−3n dB` (e.g., `−6 dB` for 2 stages, `−9 dB` for 3 stages)! Consequently, the overall `−3 dB` point occurs strictly inside the original passband: each individual stage may only drop by `−3/n dB`, pushing `fL(n)` **higher** and pulling `fH(n)` **lower**.',
      },
      {
        heading: 'Gain-Bandwidth Trade-off',
        body: 'In low frequencies, coupling and emitter bypass capacitors create high-pass poles governing `fL`. At high frequencies, transistor junction capacitances (`Cπ, Cµ`) magnified by the Miller effect create low-pass poles governing `fH`. As `n` grows, total voltage gain multiplies exponentially (`|Av1|ⁿ`), while usable bandwidth contracts by the shrinkage factor `√(2^(1/n) − 1)`.',
      },
    ],
    hasShrinkageTable: true,
  },
  {
    id: 'm5',
    index: '05',
    title: 'Direct-Coupled & Differential Amplifiers (Thermal Drift)',
    summary:
      'Managing DC level shifting, temperature-induced Q-point drift, and how symmetric differential pairs cancel common-mode thermal drift.',
    keyEquations: [
      'dVBE / dT ≈ −2 mV/°C   |   ICBO(T2) ≈ ICBO(T1) · 2^((T2 − T1)/10)',
      'CMRR(dB) = 20 · log10(|Ad| / |Acm|)',
    ],
    sections: [
      {
        heading: 'The Thermal Drift Problem in Direct-Coupled Stages',
        body: 'In a direct-coupled amplifier, there are no capacitors to distinguish a slow DC sensor signal from a slow temperature-induced shift in `VBE` (`≈ −2 mV/°C`) or reverse saturation current `ICBO` (roughly doubling every `10 °C`). A tiny `10 mV` drift at Stage 1 gets multiplied by the entire cascade gain—easily saturating the final stage into cutoff or clipping!',
      },
      {
        heading: 'Differential Amplifier Solution',
        body: 'Modern analog ICs solve thermal drift using a matched **emitter-coupled differential pair** fabricated side-by-side on the same silicon die. Because both transistors experience identical temperature changes (`ΔVBE1 = ΔVBE2`), thermal drift behaves as a **common-mode signal** (`vcm`). Taking the differential output `vod = vc1 − vc2` cancels the drift while amplifying the desired difference signal (`vid = v1 − v2`), quantified by the Common-Mode Rejection Ratio (**CMRR**).',
      },
    ],
  },
  {
    id: 'm6',
    index: '06',
    title: 'Special Topologies: Darlington Pair (CC–CC) & Cascode (CE–CB)',
    summary:
      'Two classic 2-transistor compound structures engineered for ultra-high input impedance (Darlington) and wideband Miller suppression (Cascode).',
    keyEquations: [
      'β(Darlington) ≈ β1 · β2   |   Ri(Darlington) ≈ β1 · β2 · RE   |   VBE(total) ≈ 1.4 V',
      'Av1(Cascode) ≈ −gm1 · (1 / gm2) ≈ −1   ⇒   CM,in = Cµ1(1 − Av1) ≈ 2 · Cµ1',
    ],
    sections: [
      {
        heading: 'Darlington Pair (CC–CC Compound Stage)',
        body: 'Connects the emitter of `Q1` directly into the base of `Q2` with tied collectors. The pair acts as a single super-transistor with current gain `βeff = β1·β2 + β1 + β2 ≈ β1·β2` (often `5,000–20,000`) and megaohm-class input resistance. Trade-offs include a doubled turn-on drop (`VBE ≈ 1.4 V`), slightly slower turn-off switching, and leakage current amplification from `Q1` into `Q2`.',
      },
      {
        heading: 'Cascode Amplifier (CE–CB Wideband Stage)',
        body: 'Stacks a Common-Base transistor `Q2` directly on top of a Common-Emitter transistor `Q1`. Because the CB emitter presents a very low AC input impedance (`Ri2 ≈ re2 = 1/gm2`), the voltage gain of the CE input stage stays near `−1`. This collapses Miller input capacitance from `Cµ(1 + gm1·RC)` down to just **`2·Cµ`**, extending high-frequency bandwidth `fH` dramatically—while `Q2` passes the full signal current `gm1·vin` into `RC` to preserve the full voltage gain `Av ≈ −gm1·RC`!',
      },
    ],
    hasCascodeDiagram: true,
  },
];

const SHRINKAGE_ROWS = [1, 2, 3, 4, 5].map((n) => {
  const factor = Math.sqrt(Math.pow(2, 1 / n) - 1);
  return {
    n,
    factor,
    fLMultiplier: 1 / factor,
    fHMultiplier: factor,
    stageDropDb: -(3 / n),
  };
});

interface LectureNotesProps {
  onNavigateTab: (tab: TabId) => void;
}

export const LectureNotes: React.FC<LectureNotesProps> = ({ onNavigateTab }) => {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    m1: true,
    m3: true,
  });

  const toggleModule = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    LECTURE_MODULES.forEach((m) => {
      next[m.id] = true;
    });
    setOpenIds(next);
  };

  const collapseAll = () => {
    setOpenIds({});
  };

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-indigo-600 mb-1">
            Unit 1 Curriculum · 6 Core Lecture Modules
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Multistage Amplifiers — Structured Lecture Notes
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            Expand each module for derivations, physical intuition, small-signal equations, and design trade-offs.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={expandAll}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            Collapse All
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('lab')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap"
          >
            Simulate in Lab
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Golden Rules for Solving Numericals Callout Box (Clean hairline border, NO thick border-l-4) */}
      <section className="rounded-xl bg-slate-900 text-slate-100 border border-slate-800 p-6 sm:p-7">
        <div className="flex items-center gap-2.5 text-emerald-400 text-xs font-semibold tracking-wide mb-2">
          <Compass className="w-4 h-4 shrink-0" />
          <span>Exam &amp; Problem-Solving Playbook</span>
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-white mb-4">
          Golden Rules for Solving Multistage Amplifier Numericals
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-lg bg-slate-800/70 border border-slate-700/80 p-4">
            <div className="font-mono text-xs text-emerald-400 font-semibold mb-1.5">
              Rule 01 · DC Bias First
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              Open-circuit all capacitors. Solve the DC bias network of each stage to find{' '}
              <MathFormula formula="ICQ" className="text-white" />, then compute{' '}
              <MathFormula formula="gm = ICQ / VT" className="text-white" /> and{' '}
              <MathFormula formula="rπ = β / gm" className="text-white" />.
            </p>
          </div>

          <div className="rounded-lg bg-slate-800/70 border border-slate-700/80 p-4">
            <div className="font-mono text-xs text-emerald-400 font-semibold mb-1.5">
              Rule 02 · AC Midband Model
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              Short all coupling &amp; bypass capacitors (<MathFormula formula="CC, CE" className="text-white" />) and tie{' '}
              <MathFormula formula="VCC" className="text-white" /> to AC ground. Sketch the hybrid-π equivalent clearly.
            </p>
          </div>

          <div className="rounded-lg bg-slate-800/70 border border-slate-700/80 p-4">
            <div className="font-mono text-xs text-emerald-400 font-semibold mb-1.5">
              Rule 03 · Work Backwards
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              Always analyze from the <strong className="text-white">last stage back to the first</strong>. Find{' '}
              <MathFormula formula="Ri2" className="text-white" /> first so you can compute Stage 1’s loaded collector resistance{' '}
              <MathFormula formula="R'L1 = RC1 ∥ Ri2" className="text-white" />.
            </p>
          </div>

          <div className="rounded-lg bg-slate-800/70 border border-slate-700/80 p-4">
            <div className="font-mono text-xs text-emerald-400 font-semibold mb-1.5">
              Rule 04 · Multiply Linear, Add dB
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              Multiply loaded linear voltage gains (<MathFormula formula="Av = Av1 · Av2" className="text-white" />) preserving minus signs for phase, or add stage decibels (<MathFormula formula="20·log10|Av|" className="text-white" />).
            </p>
          </div>
        </div>
      </section>

      {/* 6 Expandable / Collapsible Module Cards */}
      <div className="space-y-4">
        {LECTURE_MODULES.map((mod) => {
          const isOpen = Boolean(openIds[mod.id]);

          return (
            <article
              key={mod.id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                aria-expanded={isOpen}
                className="w-full text-left px-5 sm:px-6 py-5 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600"
              >
                <div className="space-y-1">
                  <div className="text-xs font-mono text-indigo-600 font-semibold">
                    Module {mod.index}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {mod.index}. {mod.title}
                  </h3>
                  <p className="text-sm text-slate-600 max-w-3xl">{mod.summary}</p>
                </div>

                <span className="mt-1 p-2 rounded-lg text-slate-500 bg-slate-100 shrink-0">
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
              </button>

              {isOpen && (
                <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 space-y-6">
                  {/* Key Governing Equations Box */}
                  <div className="rounded-lg bg-indigo-50/50 border border-indigo-100 p-4">
                    <div className="text-xs font-semibold text-indigo-800 mb-2">
                      Governing Equations
                    </div>
                    <div className="space-y-2">
                      {mod.keyEquations.map((eq, i) => (
                        <MathFormula key={i} formula={eq} display={true} />
                      ))}
                    </div>
                  </div>

                  {/* Explanatory Sections */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {mod.sections.map((sec, sIdx) => (
                      <div key={sIdx} className="space-y-2">
                        <h4 className="text-base font-semibold text-slate-900">
                          {sec.heading}
                        </h4>
                        <div className="text-sm text-slate-700 leading-relaxed">
                          <RichMathText text={sec.body} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Module 4: Bandwidth Shrinkage Factor Reference Table */}
                  {mod.hasShrinkageTable && (
                    <div className="pt-2">
                      <h4 className="text-sm font-semibold text-slate-900 mb-3">
                        Reference Bandwidth Shrinkage Factors (Identical Non-Interacting Stages)
                      </h4>
                      <div className="overflow-x-auto rounded-lg border border-slate-200">
                        <table className="w-full text-sm text-left border-collapse">
                          <thead className="bg-slate-50 text-slate-600 text-xs font-semibold border-b border-slate-200">
                            <tr>
                              <th className="py-2.5 px-4">Stages (n)</th>
                              <th className="py-2.5 px-4">
                                Shrinkage Factor{' '}
                                <MathFormula formula="√(2^(1/n) − 1)" />
                              </th>
                              <th className="py-2.5 px-4">
                                Lower Cutoff Ratio{' '}
                                <MathFormula formula="fL(n) / fL1" />
                              </th>
                              <th className="py-2.5 px-4">
                                Upper Cutoff Ratio{' '}
                                <MathFormula formula="fH(n) / fH1" />
                              </th>
                              <th className="py-2.5 px-4">Per-Stage Drop at Cutoff</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-mono tabular-nums text-slate-800">
                            {SHRINKAGE_ROWS.map((row) => (
                              <tr key={row.n} className="hover:bg-slate-50/70">
                                <td className="py-2.5 px-4 font-semibold text-indigo-700">
                                  n = {row.n}
                                </td>
                                <td className="py-2.5 px-4">{row.factor.toFixed(3)}</td>
                                <td className="py-2.5 px-4 text-rose-700">
                                  {row.fLMultiplier.toFixed(2)}× higher
                                </td>
                                <td className="py-2.5 px-4 text-emerald-700">
                                  {(row.fHMultiplier * 100).toFixed(1)}% retained
                                </td>
                                <td className="py-2.5 px-4 text-slate-600">
                                  {row.stageDropDb.toFixed(2)} dB
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Module 6: Cascode Schematic */}
                  {mod.hasCascodeDiagram && (
                    <div className="pt-2 space-y-2">
                      <h4 className="text-sm font-semibold text-slate-900">
                        Cascode Amplifier (CE–CB) Signal Path &amp; Miller Suppression
                      </h4>
                      <CascodeDiagram />
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
