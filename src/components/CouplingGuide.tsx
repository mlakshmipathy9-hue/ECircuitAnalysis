import React, { useState } from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { MathFormula, RichMathText } from './MathFormula';
import { TabId } from '../types/eca';

type ApplicationFilter = 'all' | 'audio' | 'rf' | 'dc';
type CouplingMethod = 'rc' | 'transformer' | 'direct';

interface FilterOption {
  id: ApplicationFilter;
  label: string;
  recommended: CouplingMethod | null;
  rationaleTitle: string;
  rationaleBody: string;
  keyMetric: string;
}

const FILTER_OPTIONS: FilterOption[] = [
  {
    id: 'all',
    label: 'Compare All Methods',
    recommended: null,
    rationaleTitle: 'Selecting the Right Inter-Stage Coupling Topology',
    rationaleBody:
      'Choose a target application filter above to highlight the optimal coupling topology across DC isolation, frequency response, impedance matching, physical footprint, and monolithic IC compatibility.',
    keyMetric: '3 Core Topologies · 6 Engineering Criteria',
  },
  {
    id: 'audio',
    label: 'Audio Voltage Amp',
    recommended: 'rc',
    rationaleTitle: 'Optimal Selection: RC Coupling (Capacitive Coupling)',
    rationaleBody:
      'Audio preamplifiers (`20 Hz–20 kHz`) require flat midband gain, low distortion, minimal hum pickup, and low component cost without needing DC amplification. Series coupling capacitors (`CC`) provide clean DC bias isolation between stages so each transistor’s Q-point stays independent and thermally stable.',
    keyMetric: 'Flat 20 Hz – 20 kHz Midband · Low Cost · Zero Magnetic Hum',
  },
  {
    id: 'rf',
    label: 'RF Tuned Power Amp',
    recommended: 'transformer',
    rationaleTitle: 'Optimal Selection: Transformer Coupling',
    rationaleBody:
      "RF tuned amplifiers and discrete audio power output stages must drive low-impedance loads (`50 Ω` antennas or `8 Ω` speakers) for maximum power transfer. A coupling transformer reflects the load impedance by the turns ratio squared (`R'L = a² · RL`), simultaneously providing galvanic DC isolation and bandpass LC tank tuning.",
    keyMetric: "Impedance Matching `R'L = a²·RL` · High Power Efficiency",
  },
  {
    id: 'dc',
    label: 'DC Sensor / Op-Amp Input',
    recommended: 'direct',
    rationaleTitle: 'Optimal Selection: Direct Coupling (DC Coupling)',
    rationaleBody:
      'Strain gauges, thermocouples, biomedical signals, and monolithic operational amplifiers carry vital information down to `0 Hz` (DC). Direct coupling removes all series capacitors—allowing true DC response and effortless silicon IC integration, paired with differential input stages to suppress thermal Q-point drift.',
    keyMetric: 'True 0 Hz (DC) Passband · Monolithic IC Standard',
  },
];

interface ComparisonRow {
  criterion: string;
  rc: string;
  transformer: string;
  direct: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    criterion: 'DC Bias Isolation',
    rc: 'Excellent — coupling capacitor blocks DC completely; each stage has an independent, stable Q-point.',
    transformer:
      'Excellent — magnetic coupling gives full galvanic DC isolation; low winding resistance minimizes DC collector voltage drop.',
    direct:
      'None — Stage 1 DC collector voltage directly sets Stage 2 base bias; requires careful level-shifting or complementary NPN/PNP stages.',
  },
  {
    criterion: 'Frequency Response',
    rc: 'Flat and wide across audio/midband; rolls off at low frequencies (`fL`) due to `CC, CE` and at high frequencies (`fH`) due to junction capacitances.',
    transformer:
      'Poor flat wideband response (core losses & leakage inductance); excels in narrowband RF tuned bandpass applications.',
    direct:
      'Extends all the way down to `0 Hz` (DC) with no low-frequency cutoff `fL`; upper limit governed only by transistor `fT` and Miller effect.',
  },
  {
    criterion: 'Impedance Matching',
    rc: "Poor — Stage 2 input impedance `Ri2` directly loads `RC1` (`R'L1 = RC1 ∥ Ri2`), reducing available voltage gain.",
    transformer:
      "Superior — turns ratio `a = N1/N2` matches high output impedance to low load impedance (`R'L = a² · RL`) for maximum power transfer.",
    direct:
      'Moderate to Good — relies on topology pairing (e.g., CC emitter-follower buffer or MOSFET/Darlington input) rather than magnetic reflection.',
  },
  {
    criterion: 'Cost, Weight & Physical Size',
    rc: 'Very low cost, compact, and lightweight using standard surface-mount resistors and ceramic/electrolytic capacitors.',
    transformer:
      'High cost, bulky, heavy, and prone to electromagnetic hum pickup in audio bands (smaller air/ferrite cores at RF).',
    direct:
      'Lowest Bill of Materials (BOM) count — eliminates all inter-stage capacitors and inductors, yielding ultra-compact discrete or chip layouts.',
  },
  {
    criterion: 'Monolithic IC Suitability',
    rc: 'Limited — large coupling capacitors (`µF` range) consume prohibitive silicon die area and are typically placed off-chip.',
    transformer:
      'Unsuitable for standard low-frequency ICs (on-chip planar spiral inductors are feasible only at GHz Radio Frequency (RF) bands).',
    direct:
      'Ideal — foundational architecture of virtually all analog ICs, Operational Amplifiers (Op-Amps), comparators, and instrumentation amplifiers.',
  },
  {
    criterion: 'Thermal Stability & Drift',
    rc: 'High stability — DC thermal drift in Stage 1 is blocked by `CC` and cannot propagate into Stage 2.',
    transformer:
      'High stability — transformer primary/secondary isolation prevents DC Q-point drift from cascading.',
    direct:
      'Vulnerable in single-ended chains — requires matched differential pairs (high Common-Mode Rejection Ratio, CMRR) and active current mirrors to cancel `ΔVBE`.',
  },
];

interface CouplingGuideProps {
  onNavigateTab: (tab: TabId) => void;
}

export const CouplingGuide: React.FC<CouplingGuideProps> = ({ onNavigateTab }) => {
  const [selectedFilter, setSelectedFilter] = useState<ApplicationFilter>('audio');

  const activeConfig =
    FILTER_OPTIONS.find((f) => f.id === selectedFilter) ?? FILTER_OPTIONS[0];
  const recommendedCol = activeConfig.recommended;

  const colHeaderClass = (method: CouplingMethod) => {
    if (recommendedCol === method) {
      return 'bg-emerald-50 text-emerald-950 border-b-2 border-emerald-500';
    }
    if (recommendedCol !== null) {
      return 'bg-slate-50 text-slate-500 border-b border-slate-200';
    }
    return 'bg-slate-50 text-slate-900 border-b border-slate-200';
  };

  const colCellClass = (method: CouplingMethod) => {
    if (recommendedCol === method) {
      return 'bg-emerald-50/45 text-slate-900 font-medium';
    }
    if (recommendedCol !== null) {
      return 'bg-white text-slate-500';
    }
    return 'bg-white text-slate-700';
  };

  return (
    <div className="space-y-8">
      {/* Page Intro */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-indigo-600 mb-1">
            Inter-Stage Topology Selection Matrix
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Coupling Comparison &amp; Design Selector
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            Select an engineering application scenario to identify the optimal coupling method and inspect trade-offs across DC isolation, bandwidth, impedance matching, and IC integration.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('tutor')}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors self-start lg:self-auto whitespace-nowrap shrink-0"
        >
          Discuss Design Trade-Offs with Tutor
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Interactive Application Filter Bar */}
      <section aria-label="Application scenario selector" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-xl w-fit">
          {FILTER_OPTIONS.map((opt) => {
            const isActive = selectedFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedFilter(opt.id)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Dynamic Engineering Recommendation Panel */}
        <div
          className={`rounded-xl border p-5 sm:p-6 transition-colors ${
            recommendedCol
              ? 'bg-emerald-50/60 border-emerald-200'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                {recommendedCol && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                <h3>{activeConfig.rationaleTitle}</h3>
              </div>
              <div className="text-sm text-slate-700 leading-relaxed">
                <RichMathText text={activeConfig.rationaleBody} />
              </div>
            </div>

            <div className="md:text-right shrink-0">
              <div className="text-xs font-medium text-slate-500">Primary Advantage</div>
              <div className="mt-1 text-xs font-mono font-semibold text-emerald-800">
                <RichMathText text={activeConfig.keyMetric} className="space-y-0" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Structured Comparison Table */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr>
                <th className="py-4 px-5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 w-[18%]">
                  Engineering Criterion
                </th>

                <th className={`py-4 px-5 w-[27.3%] transition-colors ${colHeaderClass('rc')}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">RC Coupling</span>
                    {recommendedCol === 'rc' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-normal text-slate-500 mt-0.5">
                    Series Capacitor (<MathFormula formula="CC" />)
                  </div>
                </th>

                <th
                  className={`py-4 px-5 w-[27.3%] transition-colors ${colHeaderClass(
                    'transformer'
                  )}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">Transformer Coupling</span>
                    {recommendedCol === 'transformer' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-normal text-slate-500 mt-0.5">
                    Mutual Inductance (<MathFormula formula="N1 : N2" />)
                  </div>
                </th>

                <th
                  className={`py-4 px-5 w-[27.3%] transition-colors ${colHeaderClass(
                    'direct'
                  )}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">Direct Coupling</span>
                    {recommendedCol === 'direct' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-normal text-slate-500 mt-0.5">
                    Direct Collector-to-Base Wire
                  </div>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 text-sm">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.criterion}>
                  <th
                    scope="row"
                    className="py-4 px-5 font-semibold text-slate-900 bg-slate-50/50 align-top"
                  >
                    {row.criterion}
                  </th>
                  <td className={`py-4 px-5 align-top transition-colors ${colCellClass('rc')}`}>
                    <RichMathText text={row.rc} />
                  </td>
                  <td
                    className={`py-4 px-5 align-top transition-colors ${colCellClass(
                      'transformer'
                    )}`}
                  >
                    <RichMathText text={row.transformer} />
                  </td>
                  <td
                    className={`py-4 px-5 align-top transition-colors ${colCellClass(
                      'direct'
                    )}`}
                  >
                    <RichMathText text={row.direct} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
