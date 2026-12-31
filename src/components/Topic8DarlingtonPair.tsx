import React, { useMemo, useState } from 'react';
import { Activity, ArrowLeft, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { MathFormula, RichMathText, renderSvgNotation } from './MathFormula';
import {
  DARLINGTON_EXAMPLE,
  DARLINGTON_STAGES,
  DarlingtonAnalysisMode,
  DarlingtonStageId,
} from './darlington/darlingtonData';
import { DarlingtonStageDiagram } from './darlington/DarlingtonStageDiagrams';
import { DarlingtonDerivations } from './darlington/DarlingtonDerivations';

interface Topic8DarlingtonPairProps {
  onAskTutor: (prompt: string) => void;
}

const DOMAIN_BADGE_CLASSES: Record<string, string> = {
  DC: 'bg-blue-50 text-[#102a4c] border-[#c5d4e8]',
  'DC + AC': 'bg-slate-100 text-slate-800 border-slate-300',
  'Midband AC': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'Small-Signal AC': 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

const STATUS_BADGE_CLASSES: Record<string, { label: string; cls: string }> = {
  new: { label: 'NEW', cls: 'bg-amber-100 text-amber-900 border-amber-300' },
  modified: { label: 'MOD', cls: 'bg-sky-100 text-sky-900 border-sky-300' },
  existing: { label: 'SAME', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export const Topic8DarlingtonPair: React.FC<Topic8DarlingtonPairProps> = ({
  onAskTutor,
}) => {
  const [activeStage, setActiveStage] = useState<DarlingtonStageId>(1);
  const [analysisMode, setAnalysisMode] = useState<DarlingtonAnalysisMode>('derivations');

  // Interactive Laboratory State (Single CC Q2 vs. Darlington Pair Q1 + Q2)
  const [beta1, setBeta1] = useState<number>(DARLINGTON_EXAMPLE.beta1);
  const [beta2, setBeta2] = useState<number>(DARLINGTON_EXAMPLE.beta2);
  const [rsigKohm, setRsigKohm] = useState<number>(25);
  const [rEPrimeOhm, setREPrimeOhm] = useState<number>(100);

  const stageSpec =
    DARLINGTON_STAGES.find((stage) => stage.id === activeStage) ?? DARLINGTON_STAGES[0];

  const handlePrevStage = () => {
    setActiveStage((prev) => (prev > 1 ? ((prev - 1) as DarlingtonStageId) : prev));
  };

  const handleNextStage = () => {
    setActiveStage((prev) => (prev < 7 ? ((prev + 1) as DarlingtonStageId) : prev));
  };

  const lab = useMemo(() => {
    // Fixed output emitter bias IE2 = 10 mA using course standard VT = 26 mV (300 K)
    const vtMv = DARLINGTON_EXAMPLE.vtMv;
    const ie2Ma = 10;
    const re2Ohm = vtMv / ie2Ma; // 2.6 Ω
    const ie1Ma = ie2Ma / (beta2 + 1);
    const re1Ohm = vtMv / ie1Ma; // (β2 + 1) * re2

    // Current gains (exact)
    const betaSingle = beta2;
    const betaD = beta1 * beta2 + beta1 + beta2;

    // Intrinsic base input resistances (excluding bias resistor RB to isolate Q1/Q2 buffering)
    const rib2Ohm = (beta2 + 1) * (re2Ohm + rEPrimeOhm); // Single CC (Q2)
    const rib1Ohm = (beta1 + 1) * (re1Ohm + rib2Ohm); // Darlington (Q1 + Q2)

    // Source-loaded voltage transfer (vo / vs) including Rsig attenuation
    const rsigOhm = rsigKohm * 1000;
    const avSingleVs =
      (rib2Ohm / (rsigOhm + rib2Ohm)) * (rEPrimeOhm / (re2Ohm + rEPrimeOhm));
    const avDarlingtonVi =
      (rib2Ohm / (re1Ohm + rib2Ohm)) * (rEPrimeOhm / (re2Ohm + rEPrimeOhm));
    const avDarlingtonVs = (rib1Ohm / (rsigOhm + rib1Ohm)) * avDarlingtonVi;

    // Intrinsic output resistances looking back into E2 (excluding parallel RE)
    const roSingleOhm = re2Ohm + rsigOhm / (beta2 + 1);
    const roDarlingtonOhm =
      re2Ohm + (re1Ohm + rsigOhm / (beta1 + 1)) / (beta2 + 1);

    // Base current required for IE2 = 10 mA load drive (in µA)
    const ib2SingleUa = (ie2Ma * 1000) / (beta2 + 1);
    const ib1DarlingtonUa = (ie2Ma * 1000) / ((beta1 + 1) * (beta2 + 1));

    return {
      re2Ohm,
      re1Ohm,
      betaSingle,
      betaD,
      rib2Ohm,
      rib1Ohm,
      avSingleVs,
      avDarlingtonVi,
      avDarlingtonVs,
      roSingleOhm,
      roDarlingtonOhm,
      ib2SingleUa,
      ib1DarlingtonUa,
      ie1Ua: ie1Ma * 1000,
    };
  }, [beta1, beta2, rsigKohm, rEPrimeOhm]);

  const formatResistance = (ohms: number) => {
    if (ohms >= 1e6) return `${(ohms / 1e6).toFixed(2)} MΩ`;
    if (ohms >= 1e3) return `${(ohms / 1e3).toFixed(1)} kΩ`;
    return `${ohms.toFixed(1)} Ω`;
  };

  const applyPreset = (preset: 'audio' | 'sensor' | 'power') => {
    if (preset === 'audio') {
      setBeta1(100);
      setBeta2(100);
      setRsigKohm(25);
      setREPrimeOhm(100);
    } else if (preset === 'sensor') {
      setBeta1(150);
      setBeta2(120);
      setRsigKohm(80);
      setREPrimeOhm(200);
    } else {
      setBeta1(120);
      setBeta2(60);
      setRsigKohm(10);
      setREPrimeOhm(16);
    }
  };

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102a4c] tracking-tight">
            1.8 Darlington Pair
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            Single-Stage Common-Collector Amplifier (CC) → Darlington Pair (CC–CC Composite Stage).
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Walk me step-by-step through how a Darlington Pair multiplies current gain to βD = β1·β2 + β1 + β2, raises input resistance from Rib2 to Rib1 and Ri = RB ∥ Rib1, lowers output resistance Ro, and why VBE(total) = VBE1 + VBE2 ≈ 1.4 V.'
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#102a4c] bg-[#eef3f9] border border-[#c5d4e8] hover:bg-[#e1ebf7] rounded transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
        >
          ECA Help
        </button>
      </div>

      {/* ==================== OVERVIEW ==================== */}
      <section className="bg-white rounded border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            Overview: Darlington Pair Configuration and Motivation
          </h3>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Crisp Definition & Signal Flow */}
          <div className="lg:col-span-7 space-y-3">
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-snug">
              <li>
                A <strong>Darlington Pair</strong> is a two-transistor composite stage formed by connecting <strong><MathFormula formula="Q1" />’s emitter directly to <MathFormula formula="Q2" />’s base</strong> (<MathFormula formula="E1 = B2" />) with both collectors tied together.
              </li>
              <li>
                <strong>Limitation of a Single Emitter Follower:</strong> A single CC transistor (<MathFormula formula="Q2" />) provides only moderate current gain <MathFormula formula="β2" /> and input resistance <MathFormula formula="Rib2 = (β2 + 1)(re2 + R'E)" />, which can still load down high-impedance sources.
              </li>
              <li>
                <strong>Advantages of the Darlington Pair:</strong> Because <MathFormula formula="Q1" /> drives <MathFormula formula="Q2" /> directly, their gains multiply (<MathFormula formula="βD ≈ β1 · β2" />), raising input resistance <MathFormula formula="Rib1" /> into the mega-ohm range and lowering output resistance <MathFormula formula="Ro" /> to drive heavy loads from a tiny input current.
              </li>
            </ul>

            {/* Simple Signal-Flow Strip */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                Input <MathFormula formula="vi" />
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-rose-50 border border-rose-200 text-rose-900">
                <MathFormula formula="Q1" /> (CC)
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-mono text-xs">
                <MathFormula formula="E1 = B2" /> (<MathFormula formula="ie1 = ib2" />)
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900">
                <MathFormula formula="Q2" /> (CC)
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                Output <MathFormula formula="vo" />
              </span>
            </div>
          </div>

          {/* Right: Bridge Comparison (Single CC -> Darlington Pair) */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <div className="text-[11px] font-mono font-bold text-slate-700 uppercase">
              Single CC (<MathFormula formula="Q2" />) → Darlington Pair (CC–CC)
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-snug">
              <li>
                <strong>Goal:</strong> Achieve very high current gain and high input resistance to drive low-impedance loads from a small input current.
              </li>
              <li>
                <strong>Connection:</strong> Direct coupling—<MathFormula formula="Q1" />’s emitter feeds <MathFormula formula="Q2" />’s base (<MathFormula formula="IE1 = IB2" />), and collectors <MathFormula formula="C1 = C2" /> are tied together.
              </li>
              <li>
                <strong>Current Gain:</strong> Increases from <MathFormula formula="β2" /> up to <MathFormula formula="βD = β1·β2 + β1 + β2 ≈ β1·β2" />.
              </li>
              <li>
                <strong>Input Resistance:</strong> Boosted from <MathFormula formula="(β2 + 1)·R'E" /> up to <MathFormula formula="Rib1 ≈ β1·β2·R'E" />.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 1: 7-STAGE CIRCUIT PROGRESSION & COMPONENT ROLES
       * ==================================================================*/}
      <section
        id="t18-step1"
        className="bg-white rounded border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            1. Circuit Progression &amp; Component Roles (7 Stages)
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Follow Stages 1 through 7 in order. Every stage shows exactly what changed from the previous circuit before introducing its equivalent model and equations.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* 7-Stage Selector Bar */}
          <div className="space-y-3">
            <div
              className="flex flex-wrap gap-1.5"
              role="tablist"
              aria-label="Darlington pair seven sequential circuit stages"
            >
              {DARLINGTON_STAGES.map((stage) => {
                const isSelected = stage.id === activeStage;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveStage(stage.id)}
                    className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                      isSelected
                        ? 'bg-[#102a4c] text-white border-[#102a4c] shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-[#eef3f9] hover:text-[#102a4c] hover:border-[#c5d4e8]'
                    }`}
                  >
                    {stage.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Previous / Stage Indicator / Next Navigation Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#eef3f9]/65 border border-[#c5d4e8]">
              <button
                type="button"
                onClick={handlePrevStage}
                disabled={activeStage === 1}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed bg-white text-[#102a4c] border-[#c5d4e8] hover:bg-[#e1ebf7] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous Circuit
              </button>

              <div className="flex flex-wrap items-center justify-center gap-2 text-center">
                <span className="text-xs font-mono font-bold text-[#102a4c]">
                  Stage {stageSpec.id} of 7
                </span>
                <span
                  className={`px-2 py-0.5 rounded border text-[10.5px] font-mono font-bold ${
                    DOMAIN_BADGE_CLASSES[stageSpec.domain] ?? 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {stageSpec.domain}
                </span>
                <span className="hidden sm:inline text-[11px] text-slate-600">
                  Dashed amber box = <strong className="text-amber-700">NEW / MOD</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={handleNextStage}
                disabled={activeStage === 7}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed bg-[#102a4c] text-white border-[#102a4c] hover:bg-[#1e3a5f] cursor-pointer"
              >
                Next Circuit
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Active Stage Heading */}
          <div>
            <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
              Stage {stageSpec.id}: {stageSpec.title}
            </h4>
          </div>

          {/* Stage Schematic Diagram */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4 overflow-x-auto">
            <DarlingtonStageDiagram stage={activeStage} />
          </div>

          {/* Stage Explanation Grid: Purpose + What Changed From Previous Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-1.5">
              <div className="text-[11px] font-mono font-bold text-[#102a4c] uppercase tracking-wide">
                Purpose of This Stage
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                <RichMathText text={stageSpec.purpose} inline />
              </p>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-4 space-y-1.5">
              <div className="text-[11px] font-mono font-bold text-amber-800 uppercase tracking-wide">
                {activeStage === 1 ? 'Why Start Here' : `What Changed From Stage ${activeStage - 1}`}
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">
                <RichMathText text={stageSpec.changesFromPrev} inline />
              </p>
            </div>
          </div>

          {/* Components & Current Flow */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[#102a4c] font-semibold">
                    <th className="py-2 px-3">Component</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">Function in Stage {stageSpec.id}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {stageSpec.components.map((row) => {
                    const badge = STATUS_BADGE_CLASSES[row.status];
                    return (
                      <tr key={row.symbol}>
                        <td className="py-2 px-3 font-mono font-semibold text-[#102a4c] whitespace-nowrap">
                          <MathFormula formula={row.symbol} className="text-xs sm:text-sm" />
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span
                            className={`inline-block px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-slate-700 leading-snug">
                          <RichMathText text={row.role} inline />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-2">
                <div className="text-[11px] font-mono font-bold text-[#102a4c] uppercase tracking-wide">
                  Current Flow
                </div>
                <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {stageSpec.currentFlow.map((step) => (
                    <li key={step}>
                      <RichMathText text={step} inline />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-[#c5d4e8] bg-[#eef3f9]/65 p-4 space-y-2">
                <div className="text-[11px] font-mono font-bold text-[#102a4c] uppercase tracking-wide">
                  Key Equations for Stage {stageSpec.id}
                </div>
                <div className="space-y-1.5">
                  {stageSpec.equations.map((eq) => (
                    <div
                      key={eq}
                      className="rounded bg-white border border-slate-200 px-3 py-1.5 text-xs sm:text-sm text-[#102a4c] font-semibold overflow-x-auto"
                    >
                      <MathFormula formula={eq} />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-[#c5d4e8]">
                  <strong className="text-[#102a4c]">Assumptions:</strong>{' '}
                  <RichMathText text={stageSpec.assumptions} inline />
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Stage Navigation */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handlePrevStage}
              disabled={activeStage === 1}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102a4c] hover:underline disabled:opacity-40 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {activeStage > 1
                ? DARLINGTON_STAGES[activeStage - 2].shortLabel
                : 'First Stage'}
            </button>

            <button
              type="button"
              onClick={handleNextStage}
              disabled={activeStage === 7}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102a4c] hover:underline disabled:opacity-40 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
            >
              {activeStage < 7
                ? DARLINGTON_STAGES[activeStage].shortLabel
                : 'Final Stage'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 2: MATHEMATICAL DERIVATIONS (1–9) & INTERACTIVE LABORATORY
       * ==================================================================*/}
      <section
        id="t18-step2"
        className="bg-white rounded border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Analysis &amp; Interactive Laboratory
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Follow the nine step-by-step DC and AC derivations, then switch to the laboratory to test how <MathFormula formula="β1" />, <MathFormula formula="β2" />, <MathFormula formula="Rsig" />, and <MathFormula formula="R'E" /> affect signal buffering.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Topic 1.5–Style Two-Tab Switcher */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200"
            role="tablist"
            aria-label="Darlington Analysis and Laboratory Tabs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={analysisMode === 'derivations'}
              onClick={() => setAnalysisMode('derivations')}
              className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                analysisMode === 'derivations'
                  ? 'bg-[#1e3a5f] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-white hover:text-slate-900'
              }`}
            >
              1. Mathematical Derivations (Steps 1–9)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={analysisMode === 'lab'}
              onClick={() => setAnalysisMode('lab')}
              className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                analysisMode === 'lab'
                  ? 'bg-[#1e3a5f] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-white hover:text-slate-900'
              }`}
            >
              2. Laboratory Exercise (Interactive Buffer Bench)
            </button>
          </div>

          {/* Tab 1: 9-Step Mathematical Derivations */}
          <div className={analysisMode === 'derivations' ? 'block' : 'hidden'}>
            <DarlingtonDerivations />
          </div>

          {/* Tab 2: Preserved Interactive Laboratory (kept mounted so slider state persists) */}
          <div
            id="t18-step3"
            className={`${
              analysisMode === 'lab' ? 'block' : 'hidden'
            } rounded-xl bg-white border border-slate-200 overflow-hidden scroll-mt-20`}
          >
            <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                Laboratory Exercise: Single Common-Collector (<MathFormula formula="Q2" />) vs. Darlington Pair (<MathFormula formula="Q1" /> + <MathFormula formula="Q2" />)
              </h4>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                Compare intrinsic transistor buffering at fixed <MathFormula formula="IE2 = 10 mA" /> (<MathFormula formula="VT = 26 mV" />, <MathFormula formula="re2 = 2.6 Ω" />). Bias resistor <MathFormula formula="RB" /> is omitted here so you directly compare <MathFormula formula="Rib2" /> vs. <MathFormula formula="Rib1" /> against <MathFormula formula="Rsig" /> and <MathFormula formula="R'E" />.
              </p>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {/* 4-Card KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                <div className="rounded-xl bg-amber-50/60 border border-amber-200 px-3 py-2.5">
                  <div className="text-[10px] font-mono font-bold text-amber-800 uppercase">
                    Current Gain <MathFormula formula="β2 → βD" className="normal-case text-amber-800" />
                  </div>
                  <div className="mt-0.5 text-lg font-bold font-mono text-amber-950 tabular-nums">
                    {lab.betaSingle} → {lab.betaD.toLocaleString()}
                  </div>
                  <div className="text-[11px] font-mono text-amber-800">
                    {(lab.betaD / lab.betaSingle).toFixed(0)}× stronger current drive
                  </div>
                </div>

                <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 px-3 py-2.5">
                  <div className="text-[10px] font-mono font-bold text-indigo-800 uppercase">
                    Base Resistance <MathFormula formula="Rib2 → Rib1" className="normal-case text-indigo-800" />
                  </div>
                  <div className="mt-0.5 text-lg font-bold font-mono text-indigo-950 tabular-nums">
                    {formatResistance(lab.rib2Ohm)} → {formatResistance(lab.rib1Ohm)}
                  </div>
                  <div className="text-[11px] font-mono text-indigo-700">
                    {(lab.rib1Ohm / lab.rib2Ohm).toFixed(0)}× higher <MathFormula formula="Rib1" className="text-indigo-700" />
                  </div>
                </div>

                <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 px-3 py-2.5">
                  <div className="text-[10px] font-mono font-bold text-emerald-800 uppercase">
                    Delivered Signal (<MathFormula formula="vo / vs" className="normal-case text-emerald-800" />)
                  </div>
                  <div className="mt-0.5 text-lg font-bold font-mono text-emerald-950 tabular-nums">
                    {(lab.avSingleVs * 100).toFixed(0)}% → {(lab.avDarlingtonVs * 100).toFixed(1)}%
                  </div>
                  <div className="text-[11px] font-mono text-emerald-800">
                    Core <MathFormula formula="vo / vi" className="text-emerald-800" /> = {lab.avDarlingtonVi.toFixed(3)}
                  </div>
                </div>

                <div className="rounded-xl bg-sky-50/60 border border-sky-200 px-3 py-2.5">
                  <div className="text-[10px] font-mono font-bold text-sky-800 uppercase">
                    Output Resistance <MathFormula formula="Ro" className="normal-case text-sky-800" />
                  </div>
                  <div className="mt-0.5 text-lg font-bold font-mono text-sky-950 tabular-nums">
                    {formatResistance(lab.roSingleOhm)} → {formatResistance(lab.roDarlingtonOhm)}
                  </div>
                  <div className="text-[11px] font-mono text-sky-700">
                    {(lab.roSingleOhm / Math.max(0.1, lab.roDarlingtonOhm)).toFixed(1)}× lower (excluding <MathFormula formula="RE" className="text-sky-700" />)
                  </div>
                </div>
              </div>

              {/* Live Voltage Transfer & Current Cascade Visualizer SVG */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-[#1e3a5f]" />
                    SIGNAL PRESERVATION &amp; CURRENT MULTIPLICATION (FOR <MathFormula formula="IE2 = 10 mA" className="text-xs" />)
                  </span>
                  <span className="font-mono text-[#102a4c] font-semibold tabular-nums">
                    Input Drive: <MathFormula formula="IB1" className="text-xs" /> = {lab.ib1DarlingtonUa.toFixed(2)} µA (vs. <MathFormula formula="IB2" className="text-xs" /> = {lab.ib2SingleUa.toFixed(1)} µA Single CC)
                  </span>
                </div>

                <svg
                  viewBox="0 0 680 212"
                  className="w-full max-h-[250px] h-auto block mx-auto"
                  role="img"
                  aria-label="Live comparison bars showing delivered output voltage percentage for Source, Single Common-Collector, and Darlington Pair alongside the current multiplication cascade"
                >
                  {/* Left Zone: Voltage Transfer Bars */}
                  <text x="20" y="24" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    SOURCE-TO-LOAD TRANSFER ({renderSvgNotation('vo / vs', 11.5)})
                  </text>

                  {/* Bar 1: Source Reference (100%) */}
                  <text x="20" y="56" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    Open-Circuit {renderSvgNotation('vs', 11)}
                  </text>
                  <rect x="160" y="42" width="240" height="20" rx="5" fill="#e2e8f0" />
                  <rect x="160" y="42" width="240" height="20" rx="5" fill="#64748b" />
                  <text x="410" y="57" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    100%
                  </text>

                  {/* Bar 2: Single Common-Collector */}
                  <text x="20" y="96" fill="#be123c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    Single CC ({renderSvgNotation('Q2', 11)})
                  </text>
                  <rect x="160" y="82" width="240" height="22" rx="5" fill="#ffe4e6" />
                  <rect
                    x="160"
                    y="82"
                    width={Math.max(4, lab.avSingleVs * 240)}
                    height="22"
                    rx="5"
                    fill="#e11d48"
                  />
                  <text x="410" y="97" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {(lab.avSingleVs * 100).toFixed(1)}%
                  </text>

                  {/* Bar 3: Darlington Pair */}
                  <text x="20" y="138" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    Darlington ({renderSvgNotation('Q1+Q2', 11)})
                  </text>
                  <rect x="160" y="124" width="240" height="22" rx="5" fill="#d1fae5" />
                  <rect
                    x="160"
                    y="124"
                    width={Math.max(4, lab.avDarlingtonVs * 240)}
                    height="22"
                    rx="5"
                    fill="#059669"
                  />
                  <text x="410" y="139" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {(lab.avDarlingtonVs * 100).toFixed(1)}%
                  </text>

                  {/* Divider */}
                  <line x1="468" y1="14" x2="468" y2="196" stroke="#cbd5e1" strokeWidth="1.4" strokeDasharray="4 4" />

                  {/* Right Zone: Current Multiplication Cascade */}
                  <text x="486" y="24" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    DC CURRENT CASCADE (10 mA)
                  </text>

                  {/* Stage 1 box: IB1 */}
                  <rect x="486" y="38" width="174" height="38" rx="8" fill="#eef3f9" stroke="#5b7aa8" strokeWidth="1.6" />
                  <text x="498" y="54" fill="#102a4c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    INPUT BASE ({renderSvgNotation('IB1', 10)})
                  </text>
                  <text x="498" y="70" fill="#102a4c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {lab.ib1DarlingtonUa.toFixed(2)} µA
                  </text>

                  <line x1="573" y1="76" x2="573" y2="94" stroke="#1e3a5f" strokeWidth="2.2" />
                  <polygon points="568,89 578,89 573,96" fill="#1e3a5f" />
                  <text x="582" y="89" fill="#1e3a5f" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    × ({beta1 + 1})
                  </text>

                  {/* Stage 2 box: IE1 = IB2 */}
                  <rect x="486" y="96" width="174" height="38" rx="8" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.6" />
                  <text x="498" y="112" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    MIDDLE ({renderSvgNotation('IE1 = IB2', 10)})
                  </text>
                  <text x="498" y="128" fill="#78350f" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    {lab.ie1Ua.toFixed(1)} µA
                  </text>

                  <line x1="573" y1="134" x2="573" y2="152" stroke="#059669" strokeWidth="2.2" />
                  <polygon points="568,147 578,147 573,154" fill="#059669" />
                  <text x="582" y="147" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    × ({beta2 + 1})
                  </text>

                  {/* Stage 3 box: IE2 */}
                  <rect x="486" y="154" width="174" height="38" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.8" />
                  <text x="498" y="170" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    OUTPUT EMITTER ({renderSvgNotation('IE2', 10)})
                  </text>
                  <text x="498" y="186" fill="#064e3b" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    10,000 µA (10.0 mA)
                  </text>

                  {/* Bottom Note */}
                  <rect x="20" y="164" width="428" height="28" rx="6" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.4" />
                  <text x="32" y="182" fill="#334155" fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                    Because {renderSvgNotation('Rib1 ≫ Rsig', 10.5)}, almost zero signal drops across {renderSvgNotation('Rsig', 10.5)}.
                  </text>
                </svg>
              </div>

              {/* Interactive Controls */}
              <div className="rounded-xl border border-[#c5d4e8] bg-[#eef3f9]/40 p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#c5d4e8]/80">
                  <div className="text-xs font-mono font-bold text-[#102a4c] inline-flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#1e3a5f]" />
                    BUFFERING &amp; GAIN CONTROLS
                  </div>

                  <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-white border border-[#c5d4e8] rounded-lg">
                    <button
                      type="button"
                      onClick={() => applyPreset('audio')}
                      className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-[#eef3f9] hover:text-[#102a4c] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Audio Pre-Driver
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset('sensor')}
                      className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-[#eef3f9] hover:text-[#102a4c] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      High-Z Sensor Buffer
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset('power')}
                      className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-[#eef3f9] hover:text-[#102a4c] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Heavy Load Driver
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                      <label htmlFor="t18-b1">
                        Driver Gain <MathFormula formula="β1" />
                      </label>
                      <span className="font-mono font-bold text-[#102a4c] tabular-nums">
                        {beta1}
                      </span>
                    </div>
                    <input
                      id="t18-b1"
                      type="range"
                      min={40}
                      max={200}
                      step={10}
                      value={beta1}
                      onChange={(e) => setBeta1(parseInt(e.target.value, 10))}
                      className="w-full accent-[#1e3a5f]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                      <label htmlFor="t18-b2">
                        Output Gain <MathFormula formula="β2" />
                      </label>
                      <span className="font-mono font-bold text-emerald-700 tabular-nums">
                        {beta2}
                      </span>
                    </div>
                    <input
                      id="t18-b2"
                      type="range"
                      min={40}
                      max={200}
                      step={10}
                      value={beta2}
                      onChange={(e) => setBeta2(parseInt(e.target.value, 10))}
                      className="w-full accent-emerald-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                      <label htmlFor="t18-rsig">
                        Source Res. <MathFormula formula="Rsig" />
                      </label>
                      <span className="font-mono font-bold text-rose-700 tabular-nums">
                        {rsigKohm} kΩ
                      </span>
                    </div>
                    <input
                      id="t18-rsig"
                      type="range"
                      min={1}
                      max={100}
                      step={1}
                      value={rsigKohm}
                      onChange={(e) => setRsigKohm(parseInt(e.target.value, 10))}
                      className="w-full accent-rose-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                      <label htmlFor="t18-re">
                        Emitter Load <MathFormula formula="R'E" />
                      </label>
                      <span className="font-mono font-bold text-amber-700 tabular-nums">
                        {rEPrimeOhm} Ω
                      </span>
                    </div>
                    <input
                      id="t18-re"
                      type="range"
                      min={10}
                      max={1000}
                      step={10}
                      value={rEPrimeOhm}
                      onChange={(e) => setREPrimeOhm(parseInt(e.target.value, 10))}
                      className="w-full accent-amber-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * SECTION 3: SUMMARY COMPARISON TABLE (STRICT UNIFIED NOTATION)
       * ==================================================================*/}
      <section className="bg-white rounded border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            3. Summary Comparison: Single Common-Collector vs. Darlington Pair
          </h3>
        </div>
        <div className="p-5 sm:p-6">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[#102a4c] font-semibold">
                  <th className="py-2.5 px-4">Parameter</th>
                  <th className="py-2.5 px-4">Single Common-Collector (<MathFormula formula="Q2" />)</th>
                  <th className="py-2.5 px-4 bg-[#eef3f9]/70 text-[#102a4c]">
                    Darlington Pair (<MathFormula formula="Q1" /> + <MathFormula formula="Q2" />)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Current Gain
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="β2" /> (typically 50–200)
                  </td>
                  <td className="py-2.5 px-4 bg-[#eef3f9]/30 font-semibold text-emerald-900">
                    <MathFormula formula="βD = β1·β2 + β1 + β2 ≈ β1·β2" className="text-emerald-900" /> (5,000–25,000)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Transistor Input Resistance
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="Rib2 = (β2 + 1)(re2 + R'E)" />
                  </td>
                  <td className="py-2.5 px-4 bg-[#eef3f9]/30 font-semibold text-emerald-900">
                    <MathFormula formula="Rib1 = (β1 + 1)(re1 + Rib2) ≈ β1·β2·R'E" className="text-emerald-900" />
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Overall Input Resistance (<MathFormula formula="Ri" />)
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="Ri = RB ∥ Rib2" />
                  </td>
                  <td className="py-2.5 px-4 bg-[#eef3f9]/30 font-medium text-slate-900">
                    <MathFormula formula="Ri = RB ∥ Rib1" /> (often limited by <MathFormula formula="RB" />)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Output Resistance (<MathFormula formula="Ro" />)
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="RE ∥ [re2 + R'B / (β2 + 1)]" />
                  </td>
                  <td className="py-2.5 px-4 bg-[#eef3f9]/30 font-medium text-slate-900">
                    <MathFormula formula="RE ∥ [re2 + (re1 + R'B / (β1 + 1)) / (β2 + 1)]" />
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Midband Voltage Gain (<MathFormula formula="Av = vo / vi" />)
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="R'E / (re2 + R'E) ≈ +1" /> (0° in-phase)
                  </td>
                  <td className="py-2.5 px-4 bg-[#eef3f9]/30 font-medium">
                    <MathFormula formula="R'E / (2·re2 + R'E) ≈ +1" /> (0° in-phase)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Base–Emitter Turn-On Voltage
                  </td>
                  <td className="py-2.5 px-4 text-emerald-800">
                    <MathFormula formula="VBE2 ≈ 0.7 V" className="text-emerald-800" />
                  </td>
                  <td className="py-2.5 px-4 bg-[#eef3f9]/30 text-amber-900">
                    <MathFormula formula="VBE(total) = VBE1 + VBE2 ≈ 1.4 V" className="text-amber-900" />
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Saturation Drop (<MathFormula formula="VCE(sat)" />)
                  </td>
                  <td className="py-2.5 px-4 text-emerald-800">
                    ≈ 0.2 V
                  </td>
                  <td className="py-2.5 px-4 bg-[#eef3f9]/30 text-amber-900">
                    ≈ 0.9 V (<MathFormula formula="VBE2 + VCE1(sat)" className="text-amber-900" />)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Leakage &amp; Switching Speed
                  </td>
                  <td className="py-2.5 px-4 text-emerald-800">Low leakage, faster turn-off</td>
                  <td className="py-2.5 px-4 bg-[#eef3f9]/30 text-amber-900">
                    Amplified leakage &amp; slower turn-off (reduced by a <MathFormula formula="B2–E2" className="text-amber-900" /> bleeder resistor)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
