import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, List } from 'lucide-react';
import { PrereqNetworkAnalysis } from './prerequisites/PrereqNetworkAnalysis';
import { PrereqBjtFundamentals } from './prerequisites/PrereqBjtFundamentals';
import { PrereqBjtBiasing } from './prerequisites/PrereqBjtBiasing';
import { PrereqAmplifierAnalysis } from './prerequisites/PrereqAmplifierAnalysis';
import { PrereqBjtModels } from './prerequisites/PrereqBjtModels';
import { RichMathText } from './MathFormula';

export type PrereqModuleId =
  | 'network'
  | 'bjt-fundamentals'
  | 'bjt-biasing'
  | 'amplifier-analysis'
  | 'bjt-models';

export interface PrereqSubtopicMeta {
  code: string;
  title: string;
}

export interface PrereqModuleMeta {
  id: PrereqModuleId;
  number: string;
  shortCode: string;
  title: string;
  subtitle: string;
  subtopics: PrereqSubtopicMeta[];
}

export const PREREQ_MODULES: PrereqModuleMeta[] = [
  {
    id: 'network',
    number: '01',
    shortCode: 'P.1',
    title: 'Network Analysis Basics',
    subtitle: "Ohm's law, KCL/KVL, dividers, Thévenin, RC & AC",
    subtopics: [
      { code: '1.1', title: "Ohm's Law and Linear V–I Characteristic" },
      { code: '1.2', title: 'Series and Parallel Resistor Combinations' },
      { code: '1.3', title: "Kirchhoff's Current Law (KCL) and Voltage Law (KVL)" },
      { code: '1.4', title: 'Voltage Divider and Current Divider Circuits' },
      { code: '1.5', title: 'Thévenin Equivalent Circuit Transformation' },
      { code: '1.6', title: 'RC Charging and Discharging Circuits & Waveforms' },
      { code: '1.7', title: 'AC Sinusoidal Waveforms: Amplitude, Frequency & Phase' },
    ],
  },
  {
    id: 'bjt-fundamentals',
    number: '02',
    shortCode: 'P.2',
    title: 'BJT Fundamentals',
    subtitle: 'NPN/PNP structure, currents, regions & curves',
    subtopics: [
      { code: '2.1', title: 'NPN and PNP Transistor Structures, Symbols & Terminals' },
      { code: '2.2', title: 'BJT Current Relationships & Current-Flow Diagrams' },
      { code: '2.3', title: 'Operating Regions: Cutoff, Forward-Active & Saturation' },
      { code: '2.4', title: 'Input (IB–VBE) and Output (`IC`–VCE) Characteristic Curves' },
    ],
  },
  {
    id: 'bjt-biasing',
    number: '03',
    shortCode: 'P.3',
    title: 'BJT Biasing & DC Analysis',
    subtitle: 'Fixed/divider bias, DC/Thévenin & load line',
    subtopics: [
      { code: '3.1', title: 'Fixed-Bias Circuit vs. Voltage-Divider Bias Circuit' },
      { code: '3.2', title: 'DC Equivalent Circuit and Thévenin Equivalent Circuit' },
      { code: '3.3', title: 'DC Load-Line Graph, Q-Point Identification & Movement' },
    ],
  },
  {
    id: 'amplifier-analysis',
    number: '04',
    shortCode: 'P.4',
    title: 'Amplifier Analysis',
    subtitle: 'CE/CB/CC, RC-coupled DC/AC, 180° & Bode plot',
    subtopics: [
      { code: '4.1', title: 'Amplifier Block Diagram, Gain & Input/Output Resistance' },
      { code: '4.2', title: 'Common-Emitter (CE), Common-Base (CB) & Common-Collector (CC)' },
      { code: '4.3', title: 'RC-Coupled CE Amplifier: Complete, DC & AC Equivalents' },
      { code: '4.4', title: 'Input & Output Waveforms: 180° Phase Reversal & Clipping' },
      { code: '4.5', title: 'Frequency Response: fL, fH, Midband & Bandwidth' },
    ],
  },
  {
    id: 'bjt-models',
    number: '05',
    shortCode: 'P.5',
    title: 'BJT Equivalent Circuits & Models',
    subtitle: 'DC, PWL, Ebers–Moll, Hybrid-π, T & h-models',
    subtopics: [
      { code: '5.1', title: 'DC Active, Piecewise-Linear, Cutoff & Saturation Models' },
      { code: '5.2', title: 'The Ebers–Moll Large-Signal BJT Model' },
      { code: '5.3', title: 'Small-Signal Models: Hybrid-π, T-Equivalent & h-Parameter' },
      { code: '5.4', title: 'Comparison of Large-Signal and Small-Signal Models' },
    ],
  },
];

interface PrerequisitesViewProps {
  onOpenUnit1: () => void;
  activeModule?: PrereqModuleId;
  onSelectModule?: (moduleId: PrereqModuleId) => void;
}

export const PrerequisitesView: React.FC<PrerequisitesViewProps> = ({
  onOpenUnit1,
  activeModule: controlledModule,
  onSelectModule,
}) => {
  const [internalModule, setInternalModule] = useState<PrereqModuleId>('network');
  const [contentsOpen, setContentsOpen] = useState<boolean>(true);
  const [pendingSubtopicId, setPendingSubtopicId] = useState<string | null>(null);

  const activeModule = controlledModule ?? internalModule;

  const setActiveModule = (id: PrereqModuleId) => {
    if (onSelectModule) {
      onSelectModule(id);
    } else {
      setInternalModule(id);
    }
  };

  useEffect(() => {
    if (!pendingSubtopicId) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(pendingSubtopicId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setPendingSubtopicId(null);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [activeModule, pendingSubtopicId]);

  const activeIdx = PREREQ_MODULES.findIndex((m) => m.id === activeModule);
  const currentMeta = PREREQ_MODULES[activeIdx];
  const prevMeta = activeIdx > 0 ? PREREQ_MODULES[activeIdx - 1] : null;
  const nextMeta =
    activeIdx < PREREQ_MODULES.length - 1 ? PREREQ_MODULES[activeIdx + 1] : null;

  const selectModule = (id: PrereqModuleId) => {
    setActiveModule(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToSubtopic = (moduleId: PrereqModuleId, code: string) => {
    const anchorId = `prereq-${code.replace('.', '-')}`;
    if (moduleId === activeModule) {
      const el = document.getElementById(anchorId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      setActiveModule(moduleId);
      setPendingSubtopicId(anchorId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
            Course Prerequisites
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-3xl">
            Complete visual and analytical foundation for Electronic Circuit Analysis (ECA): inspect interactive circuit diagrams, waveforms, characteristic curves, and solved numerical examples across all five prerequisite modules.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenUnit1}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#102a4c] rounded hover:bg-[#1b3f73] transition-colors whitespace-nowrap shrink-0"
          >
            Continue to Topic 1.1
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Prerequisites Contents Section (Full 5-Module & 23-Subtopic Table of Contents) */}
      <section
        aria-label="Prerequisites Contents"
        className="rounded-xl border border-slate-200 bg-white overflow-hidden"
      >
        <button
          type="button"
          onClick={() => setContentsOpen((prev) => !prev)}
          aria-expanded={contentsOpen}
          className="w-full px-4 sm:px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 text-left hover:bg-slate-100/70 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <List className="w-4 h-4 text-[#1b3f73]" />
            <h3 className="text-sm font-bold text-[#102a4c]">Contents</h3>
            <span className="text-xs text-slate-500">
              5 Modules · 23 Topics
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
            {contentsOpen ? 'Hide' : 'Show'}
            {contentsOpen ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </span>
        </button>

        {contentsOpen && (
          <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5">
            {PREREQ_MODULES.map((mod) => {
              const isCurrent = mod.id === activeModule;
              return (
                <div
                  key={mod.id}
                  className={`rounded-lg border p-3 flex flex-col gap-2 transition-colors ${
                    isCurrent
                      ? 'border-[#1e3a5f] bg-slate-50/90'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveModule(mod.id)}
                    className="text-left group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold text-[#1b3f73]">
                        Module {mod.number}
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] font-mono font-bold uppercase text-white bg-[#1e3a5f] px-1.5 py-0.5 rounded">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs sm:text-sm font-bold text-[#102a4c] group-hover:underline">
                      {mod.title}
                    </div>
                  </button>

                  <ul className="space-y-1 border-t border-slate-200/80 pt-2">
                    {mod.subtopics.map((sub) => (
                      <li key={sub.code}>
                        <button
                          type="button"
                          onClick={() => jumpToSubtopic(mod.id, sub.code)}
                          className="w-full text-left text-xs text-slate-700 hover:text-[#102a4c] hover:bg-slate-100 rounded px-1.5 py-1 transition-colors flex items-start gap-1.5"
                        >
                          <span className="font-mono font-semibold text-[#1b3f73] shrink-0">
                            {sub.code}
                          </span>
                          <span className="leading-snug"><RichMathText text={sub.title} inline /></span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Active Module Banner + Quick Subtopic Jump Strip */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
              {Number(currentMeta.number)}. {currentMeta.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {currentMeta.subtitle} — click the expand icon on any diagram or graph to inspect it full-size.
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-[#1b3f73] bg-white border border-slate-200 px-3 py-1 rounded self-start sm:self-center shrink-0">
            Module {currentMeta.number} of 05
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/80">
          <span className="text-[11px] font-mono font-bold uppercase text-slate-500 mr-1">
            Jump to:
          </span>
          {currentMeta.subtopics.map((sub) => (
            <button
              key={sub.code}
              type="button"
              onClick={() => jumpToSubtopic(currentMeta.id, sub.code)}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white text-xs text-slate-700 hover:border-[#1e3a5f] hover:text-[#102a4c] transition-colors"
            >
              <span className="font-mono font-bold text-[#1b3f73] mr-1">{sub.code}</span>
              <span className="hidden sm:inline">{sub.title.split(':')[0].split('(')[0].trim()}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Active Module Body */}
      <section aria-label={currentMeta.title}>
        {activeModule === 'network' && <PrereqNetworkAnalysis />}
        {activeModule === 'bjt-fundamentals' && <PrereqBjtFundamentals />}
        {activeModule === 'bjt-biasing' && <PrereqBjtBiasing />}
        {activeModule === 'amplifier-analysis' && <PrereqAmplifierAnalysis />}
        {activeModule === 'bjt-models' && <PrereqBjtModels />}
      </section>

      {/* Bottom Sequential Module Navigation */}
      <footer className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          {prevMeta ? (
            <button
              type="button"
              onClick={() => selectModule(prevMeta.id)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Previous: {Number(prevMeta.number)}. {prevMeta.title}
            </button>
          ) : (
            <span className="text-xs text-slate-500">
              Module 1 of 5 · Start of Prerequisites
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 ml-auto">
          {nextMeta ? (
            <button
              type="button"
              onClick={() => selectModule(nextMeta.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#1e3a5f] text-white text-xs font-semibold hover:bg-[#162d4b] transition-colors"
            >
              Next: {Number(nextMeta.number)}. {nextMeta.title}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenUnit1}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#102a4c] text-white text-xs font-semibold hover:bg-[#1b3f73] transition-colors"
            >
              Continue to Unit 1 · Topic 1.1
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
