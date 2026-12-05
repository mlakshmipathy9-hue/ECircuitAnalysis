import React, { useState } from 'react';
import {
  Presentation,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  LayoutList,
  Monitor,
  BookOpen,
} from 'lucide-react';
import { MathFormula, RichMathText } from './MathFormula';

interface PresentationSlide {
  slideNo: number;
  kicker: string;
  title: string;
  subtitle: string;
  bullets: string[];
  keyEquation: string;
  equationCaption: string;
  speakerNotes: string;
  boardTip: string;
}

const TOPIC_1_SLIDES: PresentationSlide[] = [
  {
    slideNo: 1,
    kicker: 'Slide 01 · Lecture Opening',
    title: 'Introduction to Multistage Amplifiers',
    subtitle: 'Why real electronic systems cannot rely on a single transistor stage',
    bullets: [
      'Real-world transducers (microphones, ECG probes, RF antennas) generate weak signals in the **`10 µV–5 mV`** range.',
      'Practical receivers and audio systems typically demand overall voltage gains of **`60–100 dB`** (`10³` to `10⁵ V/V`).',
      'A single BJT or MOSFET stage is physically limited in midband gain (`≈ 20–100 V/V`) and cannot simultaneously deliver ultra-high input resistance (`Ri`) and ultra-low output resistance (`Ro`).',
      'Solution: **Cascading** — connecting two or more specialized amplifier stages in series so each stage satisfies a distinct system requirement.',
    ],
    keyEquation: 'Av(total) = vL / vs   (Target: 60–100 dB = 10³–10⁵ V/V)',
    equationCaption: 'End-to-end voltage amplification objective across a practical signal chain',
    speakerNotes:
      'Start the class by asking: "If a microphone outputs only 5 mV and a speaker needs 5 V, we need a gain of 1000 V/V (60 dB). Can one Common-Emitter transistor do this cleanly?" Let students recall single-stage BJT limits before revealing why cascading is essential.',
    boardTip:
      'Draw a simple 3-box chain on the board: [Weak Sensor] → [Multistage Cascade] → [Heavy Load].',
  },
  {
    slideNo: 2,
    kicker: 'Slide 02 · System Boundaries',
    title: 'Real-World Signal Sources & Output Loads',
    subtitle: 'Modeling the physical input transducer and final driven device',
    bullets: [
      'Every physical signal source is modeled by its **Thévenin equivalent**: ideal AC signal `vs` in series with internal resistance `Rs`.',
      'Typical inputs span wide impedance ranges: **Microphone** (`vs ≈ 5 mV`, `Rs ≈ 10 kΩ`), **ECG Electrodes** (`vs ≈ 0.5 mV`, `Rs ≈ 50 kΩ`), and **RF Antenna** (`vs ≈ 0.5 mV`, `Rs = 50 Ω`).',
      'Typical output loads (`RL`) range from heavy low-impedance actuators (**`8 Ω` loudspeaker**, **`32 Ω` headphones**) to instrumentation inputs (**`1 kΩ–1 MΩ` ADC / oscilloscope**).',
      'Because `Rs` and `RL` form voltage dividers with the amplifier’s input and output ports, impedance compatibility is just as critical as voltage gain.',
    ],
    keyEquation: 'vi1 / vs = Ri1 / (Rs + Ri1)   |   vL / von = RL / (Ron + RL)',
    equationCaption: 'Input and output port voltage-transfer ratios governing signal loss at the system ends',
    speakerNotes:
      'Clarify a common beginner misconception: the "source" in circuit diagrams is not a wall power socket — it is the physical sensor or receiver front-end producing the information signal. Reference the interactive source/load photos in Section 02.',
    boardTip:
      'Sketch the Thévenin input divider (`vs`, `Rs`, `Ri1`) on the left and the output divider (`von`, `Ron`, `RL`) on the right.',
  },
  {
    slideNo: 3,
    kicker: 'Slide 03 · Engineering Motivation',
    title: 'Why a Single CE Stage Fails on a Heavy Load',
    subtitle: 'Quantifying double voltage-divider collapse in a mismatched circuit',
    bullets: [
      'Consider a `10 kΩ` microphone (`vs = 5 mV`) wired directly to a single CE stage (`Ri1 = 2.5 kΩ`, `Av1 = 60 V/V`, `Ro1 = 3.3 kΩ`) driving an `8 Ω` loudspeaker.',
      '**Input loss:** `vi1 / vs = 2.5 / (10 + 2.5) = 20%` — **`80%`** of the microphone voltage is lost before amplification starts.',
      '**Output collapse:** `vL / vo1 = 8 / (3300 + 8) = 0.24%` — over **`99.7%`** of the amplified output drops across `Ro1` instead of the speaker!',
      '**Net result:** A `60 V/V` amplifier collapses into an attenuator delivering only `0.15 mV` (`−30.7 dB`).',
    ],
    keyEquation: 'Av(total) = (0.20) × 60 × (0.00242) ≈ 0.029 V/V (−30.7 dB)',
    equationCaption: 'A single high-gain CE stage becomes a severe attenuator without impedance buffering',
    speakerNotes:
      'Live demo cue: Click the "Single CE Stage → 8 Ω Load" preset in Section 03 during your lecture, then switch to "Proper 3-Stage Cascade" to let students watch the speaker voltage jump from 0.15 mV to nearly 500 mV.',
    boardTip:
      'Highlight the two fractions `(2.5 / 12.5)` and `(8 / 3308)` side-by-side to make the attenuation unforgettable.',
  },
  {
    slideNo: 4,
    kicker: 'Slide 04 · System Architecture',
    title: 'Three Specialized Stages in a Multistage Cascade',
    subtitle: 'Assigning input matching, voltage gain, and load drive to dedicated stages',
    bullets: [
      '**1. Input Stage (High-`Ri`, Low Noise):** Presents `Ri1 ≫ Rs` (e.g., Common-Collector emitter follower, MOSFET, or Differential Pair) so nearly `100%` of `vs` enters the cascade.',
      '**2. Intermediate Stage(s) (High Voltage Gain):** One or more Common-Emitter (CE) or Common-Source (CS) stages provide the bulk of linear voltage amplification.',
      '**3. Output Stage (Low-`Ro` Power/Current Driver):** Presents `Ron ≪ RL` (e.g., CC emitter follower or Class AB push-pull) to deliver large load current with minimal voltage drop.',
      'Together, these three specialized blocks achieve high gain, clean signal capture, and strong load driving simultaneously.',
    ],
    keyEquation: 'Ri1 ≫ Rs   →   High |Av(intermediate)|   →   Ron ≪ RL',
    equationCaption: 'Classic three-stage functional partitioning used in audio, sensor, and op-amp architectures',
    speakerNotes:
      'Emphasize that a multistage amplifier is not simply "copy-pasting the same CE circuit three times." Each block is chosen specifically for its small-signal impedance and gain role.',
    boardTip:
      'Make a 3-column summary table on the board: Stage Role | Typical Topology | Primary Design Metric.',
  },
  {
    slideNo: 5,
    kicker: 'Slide 05 · Governing Mathematics',
    title: 'Cascaded Gain Laws: Linear Product & Decibel Sum',
    subtitle: 'How individual stage gains combine across an n-stage cascade',
    bullets: [
      '**Linear Voltage Gain Multiplies:** Overall gain equals the input source-transfer ratio multiplied by the product of every **loaded** stage gain `Av1, Av2, …, Avn`.',
      '**Decibel Gain Adds:** Taking `20·log10|Av|` converts multiplication into simple addition, allowing engineers to budget stage gains rapidly.',
      '**Phase Polarity Rule:** Each inverting CE stage adds `180°` phase shift; an even number of CE stages produces a non-inverting (`0°`) output, while an odd number inverts (`180°`).',
      '**Critical Exam Rule:** Always compute each stage’s gain **under loaded conditions** (seeing `Ri(k+1)` of the following stage or final `RL`), never unloaded.',
    ],
    keyEquation: 'Av(total) = [Ri1 / (Rs + Ri1)] · Av1 · Av2 · … · Avn   |   Av(dB) = 20·log10|Av(total)| = Σ Avk(dB)',
    equationCaption: 'Master cascade gain equations in linear ratio (V/V) and logarithmic decibels (dB)',
    speakerNotes:
      'Stress the difference between `20·log10|Av|` for voltage gain and `10·log10(Ap)` for power gain. Point out that negative dB values (like −0.1 dB in a buffer) represent slight attenuation rather than phase inversion.',
    boardTip:
      'Box the word "LOADED" on the board next to `Avk` — remind students this is the #1 source of exam errors.',
  },
  {
    slideNo: 6,
    kicker: 'Slide 06 · Engineering Trade-Offs',
    title: 'Preview: Inter-Stage Loading & Bandwidth Shrinkage',
    subtitle: 'The two fundamental penalties introduced when cascading stages',
    bullets: [
      '**Inter-Stage Loading:** Stage 2’s input resistance `Ri2` appears in parallel with Stage 1’s collector resistor `RC1`, lowering effective AC load to `R\'L1 = RC1 ∥ Ri2`.',
      '**Coupling Choice:** Engineers must select between **RC coupling** (audio midband, isolated DC bias), **Transformer coupling** (impedance matching), and **Direct coupling** (DC & IC integration).',
      '**Bandwidth Shrinkage:** Cascading `n` identical stages boosts midband gain exponentially, but pushes the lower cutoff `fL(n)` upward and pulls the upper cutoff `fH(n)` downward.',
      '**Unit 1 Roadmap:** Upcoming topics solve these exact challenges via RC-coupled cascades, **Cascode** wideband stages, **Darlington** high-`Ri` pairs, and **Differential** amplifiers.',
    ],
    keyEquation: "R'L1 = RC1 ∥ Ri2   |   fH(n) = fH1 · √(2^(1/n) − 1)",
    equationCaption: 'Core inter-stage loading and n-stage high-frequency bandwidth contraction laws',
    speakerNotes:
      'Use this slide as a bridge into Topics 1.2 through 1.12. Students retain formulas much better when they see that Cascode, Darlington, and Coupling Schemes exist to solve the exact problems introduced on Day 1.',
    boardTip:
      'Show numerically that for `n = 2` identical stages, `√(2^(1/2) − 1) = 0.644` (35.6% upper-cutoff shrinkage).',
  },
  {
    slideNo: 7,
    kicker: 'Slide 07 · Worked Example & Summary',
    title: 'Quick Classroom Example & Key Takeaways',
    subtitle: 'Verifying linear multiplication, dB addition, and design principles',
    bullets: [
      '**Worked Problem:** Three cascaded stages have loaded gains `Av1 = 10`, `Av2 = 20`, and `Av3 = 5` (negligible source loss). Find overall gain in `V/V` and `dB`.',
      '**Linear Solution:** `Av(total) = 10 × 20 × 5 = 1000 V/V` (never add linear gains!).',
      '**Decibel Verification:** `Av1(dB) = 20 dB`, `Av2(dB) = 26.02 dB`, `Av3(dB) = 13.98 dB` → Sum `= 60.0 dB = 20·log10(1000)`.',
      '**3 Lecture Takeaways:** (1) Cascade for gain + impedance separation; (2) Follow High-`Ri` → High-`Av` → Low-`Ro`; (3) Multiply loaded linear gains or add stage dB.',
    ],
    keyEquation: 'Av(total) = 10 × 20 × 5 = 1000 V/V   ⇔   20 + 26.02 + 13.98 = 60.0 dB',
    equationCaption: 'Fast self-check linking linear gain multiplication to logarithmic decibel addition',
    speakerNotes:
      'Wrap up the lecture by having students answer the 3 Mini Concept Check questions right above (Checks 1.1.1 to 1.1.3) in two minutes, then invite questions before moving to Topic 1.2 (Classification of Amplifiers).',
    boardTip:
      'Ask a parting exit-ticket question: "If `Rs = 10 kΩ`, what minimum `Ri1` guarantees 95% input voltage transfer?" (Answer: `190 kΩ`).',
  },
];

function buildPlainTextDeck(): string {
  const header = [
    'UNIT 1 — TOPIC 1.1: INTRODUCTION TO MULTISTAGE AMPLIFIERS',
    'Presentation Notes & Speaker Script (ECA — Sedra & Smith / Millman & Halkias)',
    '========================================================================',
    '',
  ];

  const body = TOPIC_1_SLIDES.flatMap((s) => [
    `SLIDE ${s.slideNo}: ${s.title}`,
    `Subtitle: ${s.subtitle}`,
    ...s.bullets.map((b) => `  • ${b.replace(/\*\*/g, '').replace(/`/g, '')}`),
    `  Key Equation: ${s.keyEquation}`,
    `  Speaker Notes: ${s.speakerNotes}`,
    `  Board / Demo Tip: ${s.boardTip}`,
    '',
  ]);

  return [...header, ...body].join('\n');
}

export const Topic1PresentationNotes: React.FC = () => {
  const [currentSlideIdx, setCurrentSlideIdx] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'deck' | 'handout'>('deck');
  const [copied, setCopied] = useState<boolean>(false);

  const slide = TOPIC_1_SLIDES[currentSlideIdx];

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextDeck());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for restricted clipboard environments
      const textarea = document.createElement('textarea');
      textarea.value = buildPlainTextDeck();
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const goPrev = () => {
    setCurrentSlideIdx((prev) => Math.max(0, prev - 1));
  };

  const goNext = () => {
    setCurrentSlideIdx((prev) => Math.min(TOPIC_1_SLIDES.length - 1, prev + 1));
  };

  return (
    <section
      id="topic-1-presentation-notes"
      className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5 scroll-mt-24"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-2.5">
          <Presentation className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" />
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              05. Classroom Presentation Notes &amp; Slide Deck (7 Slides)
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Ready-to-present lecture slides with governing equations, speaker script, and live board/demo cues for Unit 1, Topic 1.1.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Deck vs Handout Mode Toggle */}
          <div
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
            role="group"
            aria-label="Presentation notes view mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('deck')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'deck'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Slide Deck
            </button>
            <button
              type="button"
              onClick={() => setViewMode('handout')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'handout'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              All Slides Handout
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyAll()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-indigo-300 transition-colors whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Copied 7 Slides</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Presentation Notes
              </>
            )}
          </button>
        </div>
      </div>

      {viewMode === 'deck' ? (
        <div className="space-y-4">
          {/* Slide Selector Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="tablist"
              aria-label="Presentation slides"
            >
              {TOPIC_1_SLIDES.map((s, idx) => {
                const isActive = idx === currentSlideIdx;
                return (
                  <button
                    key={s.slideNo}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setCurrentSlideIdx(idx)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                    }`}
                  >
                    0{s.slideNo}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                Slide {slide.slideNo} / {TOPIC_1_SLIDES.length}
              </span>
              <button
                type="button"
                onClick={goPrev}
                disabled={currentSlideIdx === 0}
                aria-label="Previous slide"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={currentSlideIdx === TOPIC_1_SLIDES.length - 1}
                aria-label="Next slide"
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Active Slide Frame (16:9 Academic Classroom Card) */}
          <div className="rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            {/* Slide Title Band */}
            <div className="bg-slate-900 text-white px-6 py-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-mono text-emerald-400 font-semibold">
                  Unit 1 · Topic 1.1 · {slide.kicker}
                </div>
                <h4 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  {slide.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-300">{slide.subtitle}</p>
              </div>
              <div className="text-xs font-mono text-slate-400 shrink-0">
                ECA Lecture Deck · {slide.slideNo} / {TOPIC_1_SLIDES.length}
              </div>
            </div>

            {/* Slide Body Content */}
            <div className="bg-slate-50/60 px-6 py-6 sm:px-8 sm:py-7 space-y-6">
              <ul className="space-y-3.5 text-sm sm:text-[15px] text-slate-800">
                {slide.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="mt-1.5 w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                    <div className="flex-1 leading-relaxed">
                      <RichMathText text={bullet} className="space-y-1" />
                    </div>
                  </li>
                ))}
              </ul>

              {/* Governing Slide Equation Highlight */}
              <div className="rounded-xl bg-indigo-50/70 border border-indigo-200/80 p-4 space-y-1.5">
                <div className="text-[11px] font-mono font-semibold text-indigo-700 uppercase tracking-wide">
                  Slide Key Relation
                </div>
                <MathFormula formula={slide.keyEquation} display={true} />
                <p className="text-xs text-slate-600">{slide.equationCaption}</p>
              </div>
            </div>
          </div>

          {/* Presenter Script & Board Cue Underneath */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 rounded-xl bg-amber-50/50 border border-amber-200/80 p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-amber-900">
                <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                Presenter / Speaker Notes (Slide 0{slide.slideNo})
              </div>
              <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                <RichMathText text={slide.speakerNotes} className="space-y-1" />
              </div>
            </div>

            <div className="lg:col-span-4 rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
              <div className="text-xs font-mono font-semibold text-indigo-700">
                Board / Live Demo Cue
              </div>
              <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                <RichMathText text={slide.boardTip} className="space-y-1" />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* All-Slides Handout View */
        <div className="space-y-4">
          {TOPIC_1_SLIDES.map((s) => (
            <article
              key={s.slideNo}
              className="rounded-xl border border-slate-200 overflow-hidden bg-white"
            >
              <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                    {s.kicker}
                  </span>
                  <h4 className="text-base font-bold text-white">{s.title}</h4>
                </div>
                <span className="text-xs text-slate-300">{s.subtitle}</span>
              </div>

              <div className="p-5 space-y-4">
                <ul className="space-y-2 text-sm text-slate-700">
                  {s.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2.5">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
                      <div className="flex-1">
                        <RichMathText text={b} className="space-y-1" />
                      </div>
                    </li>
                  ))}
                </ul>

                <MathFormula formula={s.keyEquation} display={true} />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
                  <div className="rounded-lg bg-amber-50/50 border border-amber-200/70 p-3">
                    <span className="font-mono font-semibold text-amber-900 block mb-1">
                      Speaker Notes
                    </span>
                    <RichMathText text={s.speakerNotes} className="text-slate-700 space-y-1" />
                  </div>
                  <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3">
                    <span className="font-mono font-semibold text-indigo-700 block mb-1">
                      Board / Live Demo Cue
                    </span>
                    <RichMathText text={s.boardTip} className="text-slate-700 space-y-1" />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
