import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Layers,
} from 'lucide-react';
import { COURSE_UNITS, InfoPageId, SidebarSectionId } from '../../data/units';

interface AboutEcaPageProps {
  onNavigateSection: (section: SidebarSectionId) => void;
  onOpenUnit1Topic: (topicId: string) => void;
  onOpenInfoPage: (page: InfoPageId) => void;
}

const LEARNING_RESOURCES = [
  {
    icon: BookOpen,
    title: 'Structured Theory & Derivations',
    description:
      'Step-by-step analytical derivations separating DC biasing, midband small-signal analysis, and low/high-frequency response using standard textbook notation.',
  },
  {
    icon: Layers,
    title: 'Technical Circuit Diagrams & Graphs',
    description:
      'Original IEEE-style SVG schematics, equivalent circuits, DC load lines, input/output waveforms, and frequency response plots with enlargement support.',
  },
  {
    icon: Calculator,
    title: 'Four-Level Numerical Problems',
    description:
      'Progressive calculation and design exercises spanning direct formula practice, full DC operating-point analysis, small-signal AC performance, and verified stage design.',
  },
  {
    icon: ClipboardCheck,
    title: 'Quizzes & Conceptual Assessments',
    description:
      'Topic-wise conceptual checks, prerequisite diagnostics, and instant explanatory feedback designed to reinforce exam readiness and engineering intuition.',
  },
];

const EDUCATIONAL_OBJECTIVES = [
  'Build a firm foundation in network laws, BJT fundamentals, DC biasing, and equivalent device models before advancing to multistage amplifiers.',
  'Develop disciplined two-stage analytical habits: establishing and verifying the DC Q-point first, then applying linearized small-signal models for AC performance.',
  'Visualize how interstage loading, coupling and bypass capacitors, Miller capacitance, and feedback topologies affect voltage gain, input/output resistance, and bandwidth.',
  'Connect mathematical equations directly to physical circuit diagrams, load-line trajectories, and waveform limits such as cutoff and saturation clipping.',
  'Support both self-paced undergraduate study and classroom lecture projection with clear typography and distraction-free presentation.',
];

export const AboutEcaPage: React.FC<AboutEcaPageProps> = ({
  onNavigateSection,
  onOpenUnit1Topic,
  onOpenInfoPage,
}) => {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <header className="border-b border-slate-200 pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-semibold uppercase tracking-wide text-[#1b3f73]">
            Academic Overview
          </div>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
            About Electronic Circuit Analysis (ECA)
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-3xl leading-relaxed">
            A structured, university-level digital learning resource dedicated to undergraduate Electronic Circuit Analysis, uniting rigorous derivations, accurate circuit diagrams, interactive parameter studies, and progressive numerical problem solving.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateSection('prerequisites')}
            className="px-3.5 py-2 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            View Prerequisites
          </button>
          <button
            type="button"
            onClick={() => onOpenUnit1Topic('1.1')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#102a4c] text-white text-xs font-semibold hover:bg-[#1b3f73] transition-colors"
          >
            Start Unit 1
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Purpose, Vision & Target Audience */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
          <h3 className="text-base sm:text-lg font-bold text-[#102a4c]">
            Purpose and Vision
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed">
            Electronic Circuit Analysis is a cornerstone course in undergraduate electronics engineering, yet students frequently struggle to connect abstract algebraic equations with physical transistor behavior, equivalent circuits, and waveform limits.
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            The purpose of this platform is to provide a clear, textbook-aligned companion where every concept is accompanied by accurate schematic transformations, step-by-step derivations, interactive visual curves, and verified numerical practice—supporting both independent study and classroom instruction.
          </p>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#1b3f73]" />
            <h3 className="text-base sm:text-lg font-bold text-[#102a4c]">
              Target Audience
            </h3>
          </div>
          <ul className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1b3f73] shrink-0" />
              <span>
                <strong>B.Tech Electronics &amp; Communication Engineering (ECE)</strong> undergraduate students studying core analog electronics and Electronic Circuit Analysis.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1b3f73] shrink-0" />
              <span>
                <strong>Related Engineering Disciplines</strong> including Electrical and Electronics Engineering (EEE), Electronics and Instrumentation Engineering (EIE), and allied programs.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1b3f73] shrink-0" />
              <span>
                <strong>Faculty &amp; Instructors</strong> seeking structured visual explanations and projector-ready circuit diagrams for classroom lectures.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Topics Covered in ECA */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#102a4c]">
              Topics Covered in Electronic Circuit Analysis
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Organized from foundational prerequisites through all five prescribed university syllabus units.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('syllabus')}
            className="text-xs font-semibold text-[#1b3f73] hover:text-[#102a4c] underline self-start sm:self-center"
          >
            Open Full Syllabus
          </button>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <div className="text-xs font-mono font-bold text-[#1b3f73]">
              Prerequisites (5 Modules)
            </div>
            <h4 className="text-sm font-bold text-[#102a4c]">
              Foundational Review
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Network Analysis Basics, BJT Fundamentals, BJT Biasing and DC Analysis, Amplifier Analysis, and BJT Equivalent Circuits and Models.
            </p>
          </div>

          {COURSE_UNITS.map((unit) => (
            <button
              key={unit.id}
              type="button"
              onClick={() => onNavigateSection(unit.id)}
              className="text-left rounded-lg border border-slate-200 bg-white p-4 space-y-2 hover:border-[#1b3f73] hover:bg-slate-50/60 transition-colors"
            >
              <div className="text-xs font-mono font-bold text-[#1b3f73]">
                {unit.code}
              </div>
              <h4 className="text-sm font-bold text-[#102a4c]">{unit.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {unit.subtitle}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Learning Resources Available */}
      <section className="space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-[#102a4c]">
            Learning Resources Available
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Each topic integrates conceptual, graphical, and quantitative tools in a single workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {LEARNING_RESOURCES.map((res) => {
            const Icon = res.icon;
            return (
              <div
                key={res.title}
                className="rounded-xl border border-slate-200 bg-white p-5 flex items-start gap-3.5"
              >
                <div className="p-2 rounded-lg bg-slate-100 text-[#102a4c] shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-[#102a4c]">{res.title}</h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {res.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Learning Approach & Educational Objectives */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-[#102a4c]">
            Learning Approach and Educational Objectives
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            Rather than presenting isolated formulas, the platform follows the standard engineering analysis sequence: physical schematic inspection → DC equivalent and Q-point verification → AC small-signal model reduction → frequency response and design verification.
          </p>
        </div>

        <ul className="space-y-2.5">
          {EDUCATIONAL_OBJECTIVES.map((obj, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
            >
              <CheckCircle2 className="w-4 h-4 text-[#1b3f73] mt-0.5 shrink-0" />
              <span>{obj}</span>
            </li>
          ))}
        </ul>

        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-600">
            Learn about the faculty author or share curriculum suggestions:
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenInfoPage('about-author')}
              className="px-3 py-1.5 rounded border border-slate-300 bg-white font-semibold text-[#102a4c] hover:bg-slate-50 transition-colors"
            >
              About the Author
            </button>
            <button
              type="button"
              onClick={() => onOpenInfoPage('contact-feedback')}
              className="px-3 py-1.5 rounded border border-slate-300 bg-white font-semibold text-[#102a4c] hover:bg-slate-50 transition-colors"
            >
              Contact &amp; Feedback
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
