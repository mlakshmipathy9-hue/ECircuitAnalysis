export type UnitId = 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5';
export type InfoPageId =
  | 'about-eca'
  | 'about-author'
  | 'contact-feedback'
  | 'privacy-policy'
  | 'terms-of-use'
  | 'educational-disclaimer'
  | 'copyright-info';
export type SidebarSectionId = 'syllabus' | 'prerequisites' | UnitId | InfoPageId;

export interface CourseUnit {
  id: UnitId;
  code: string;
  unitNumber: number;
  shortNumber: string;
  title: string;
  subtitle: string;
  syllabusSections: {
    heading?: string;
    text: string;
  }[];
  syllabusTopicGroups: {
    groupTitle: string;
    items: string[];
  }[];
  syllabusText: string;
  topics: string[];
  hasFullStudio: boolean;
  keyFormulas: string[];
  notes: {
    heading: string;
    body: string;
  }[];
  tutorPrompts: string[];
}

export const UNIT_1_SYLLABUS_TEXT =
  'Multistage & Differential Amplifiers: Introduction, Classification of Amplifiers, Distortion in amplifiers, Coupling Schemes, RC Coupled Amplifier using BJT, Cascaded RC Coupled BJT Amplifiers, Cascode amplifier, Darlington pair, the MOS Differential Pair, Small-Signal Operation of the MOS Differential Pair, The BJT Differential Pair, and other Nonideal Characteristics of the Differential Amplifier.';

export const COURSE_TEXTBOOKS: string[] = [
  '1. Adel. S. Sedra and Kenneth C. Smith, "Micro Electronic Circuits," 6th Edition, Oxford University Press, 2011.',
  '2. J. Millman, H. Taub and Mothiki S. PrakashRao Pulse, Digital and Switching Waveforms-2nd Ed., TMH, 2008.',
  '3. Millman, C Chalkias, "Integrated Electronics", 4thEdition, McGraw Hill Education (India) Private Ltd., 2015.',
];

export const COURSE_REFERENCES: string[] = [
  '1. Behzad Razavi, "Fundamentals of Micro Electronics", Wiley, 2010.',
  '2. Donald A Neamen, "Electronic Circuits - Analysis and Design," 3rdEdition, McGraw Hill (India), 2019.',
  '3. Robert L. Boylestad and Louis Nashelsky, "Electronic Devices and Circuits Theory", 9th Edition, Pearson/Prentice Hall, 2006.',
];

export const COURSE_UNITS: CourseUnit[] = [
  {
    id: 'unit-1',
    code: 'Unit 1',
    unitNumber: 1,
    shortNumber: '1',
    title: 'Multistage & Differential Amplifiers',
    subtitle:
      'Coupling schemes, RC-coupled BJT cascades, Cascode, Darlington & MOS/BJT differential pairs',
    syllabusSections: [{ text: UNIT_1_SYLLABUS_TEXT }],
    syllabusTopicGroups: [
      {
        groupTitle: 'Multistage & Differential Amplifiers',
        items: [
          'Introduction',
          'Classification of Amplifiers',
          'Distortion in Amplifiers',
          'Coupling Schemes',
          'RC Coupled Amplifier using BJT',
          'Cascaded RC Coupled BJT Amplifiers',
          'Cascode Amplifier',
          'Darlington Pair',
          'The MOS Differential Pair',
          'Small-Signal Operation of the MOS Differential Pair',
          'The BJT Differential Pair',
          'Other Nonideal Characteristics of the Differential Amplifier',
        ],
      },
    ],
    syllabusText: UNIT_1_SYLLABUS_TEXT,
    topics: [
      'Introduction, Classification & Distortion in Amplifiers',
      'Coupling Schemes & Cascaded RC-Coupled BJT Amplifiers',
      'Cascode Amplifier & Darlington Pair',
      'MOS & BJT Differential Pairs and Nonideal Characteristics',
    ],
    hasFullStudio: true,
    keyFormulas: [
      "R'L1 = RC1 ∥ Ri2",
      'fH(n) = fH1 · √(2^(1/n) − 1)',
    ],
    notes: [],
    tutorPrompts: [
      'Explain why Ri2 loads Stage 1',
      'Give me a 2-stage RC numerical to practice',
    ],
  },
  {
    id: 'unit-2',
    code: 'Unit 2',
    unitNumber: 2,
    shortNumber: '2',
    title: 'Frequency Response',
    subtitle:
      'Low/high-frequency CS, CE, CD & emitter follower models, internal capacitances, fβ, fT & GBW',
    syllabusSections: [
      {
        text: 'Frequency Response: Low-Frequency Response of the CS and CE Amplifiers, Internal Capacitive Effects and the High-Frequency Model of the MOSFET and the BJT, High- Frequency Response of the CE, Emitter follower, CS, CD, fβ, fT and gain bandwidth product.',
      },
    ],
    syllabusTopicGroups: [
      {
        groupTitle: 'Frequency Response',
        items: [
          'Low-Frequency Response of the CS and CE Amplifiers',
          'Internal Capacitive Effects and the High-Frequency Model of the MOSFET and the BJT',
          'High-Frequency Response of the CE Amplifier',
          'High-Frequency Response of the Emitter Follower (CC)',
          'High-Frequency Response of the CS Amplifier',
          'High-Frequency Response of the CD (Source Follower)',
          'fβ, fT and Gain-Bandwidth Product',
        ],
      },
    ],
    syllabusText:
      'Frequency Response: Low-Frequency Response of the CS and CE Amplifiers, Internal Capacitive Effects and the High-Frequency Model of the MOSFET and the BJT, High- Frequency Response of the CE, Emitter follower, CS, CD, fβ, fT and gain bandwidth product.',
    topics: [
      'Low-Frequency Response of CS & CE Amplifiers',
      'High-Frequency MOSFET & BJT Hybrid-π Models',
      'High-Frequency CE, Emitter Follower, CS & CD',
      'fβ, fT and Gain-Bandwidth Product (GBW)',
    ],
    hasFullStudio: false,
    keyFormulas: [
      'fT = gm / [2π(Cπ + Cµ)]   |   fβ = fT / β0',
      "CM,in = Cµ(1 − Av) = Cµ(1 + gm · R'L)   |   GBW = |Av0| · fH",
      'fL ≈ (1 / 2π) · Σ [ 1 / (Ri,seen · Ci) ]   (Short-Circuit Time Constants)',
    ],
    notes: [
      {
        heading: 'Low-Frequency Response (CS & CE Amplifiers)',
        body: 'External coupling (`CC1, CC2`) and bypass (`CS, CE`) capacitors establish lower cutoff poles. Using the **short-circuit time-constant (SCTC)** method, each capacitor’s pole frequency is estimated by shorting all other large capacitors: `fL ≈ (1 / 2π) · (1/(RC1·CC1) + 1/(RE·CE) + 1/(RC2·CC2))`, where the bypass capacitor `CE` typically dominates because it sees the smallest resistance (`re ≈ 1/gm`).',
      },
      {
        heading: 'High-Frequency Hybrid-π Models (BJT & MOSFET)',
        body: "At high frequencies, coupling/bypass capacitors act as shorts while tiny internal device capacitances (`Cπ, Cµ` in BJTs; `Cgs, Cgd` in MOSFETs) shunt the signal. In inverting CE and CS stages, `Cµ` (or `Cgd`) bridges input and output and gets magnified by the Miller factor `(1 + gm·R'L)`, creating the dominant high-frequency pole `fH`.",
      },
      {
        heading: 'Emitter Follower (CC), Source Follower (CD), fβ & fT',
        body: 'Non-inverting followers (CC/CD) have voltage gain `Av ≈ +1`, so their Miller capacitance is nearly zero—giving them much higher bandwidth than CE/CS stages. Device speed is characterized by the unity-current-gain transition frequency `fT = gm / [2π(Cπ + Cµ)]` and the beta-cutoff frequency `fβ = fT / β0`.',
      },
    ],
    tutorPrompts: [
      'Derive the relation between fT, fβ, and midband β0 in a BJT hybrid-π model',
      'Why does an Emitter Follower have a much higher fH than a CE amplifier?',
      'Give me a high-frequency CE amplifier numerical to calculate CM,in and fH',
    ],
  },
  {
    id: 'unit-3',
    code: 'Unit 3',
    unitNumber: 3,
    shortNumber: '3',
    title: 'Feedback Amplifiers & Oscillators',
    subtitle:
      '4 negative feedback topologies (Series/Shunt), Barkhausen criterion, RC, LC, Relaxation & Crystal oscillators',
    syllabusSections: [
      {
        text: 'Feedback Amplifiers: Introduction, The General Feedback Structure, Some Properties of Negative Feedback, The Four Basic Feedback Topologies, Series-Shunt, Series-Series, Shunt-Shunt, Shunt-Series.',
      },
      {
        text: 'Oscillators: General Considerations, Phase Shift Oscillator, Wien-Bridge Oscillator, LC Oscillators, Relaxation Oscillator, Crystal Oscillators, Illustrative Problems.',
      },
    ],
    syllabusTopicGroups: [
      {
        groupTitle: 'Feedback Amplifiers',
        items: [
          'Introduction',
          'The General Feedback Structure',
          'Some Properties of Negative Feedback',
          'The Four Basic Feedback Topologies',
          'Series-Shunt Feedback Topology',
          'Series-Series Feedback Topology',
          'Shunt-Shunt Feedback Topology',
          'Shunt-Series Feedback Topology',
        ],
      },
      {
        groupTitle: 'Oscillators',
        items: [
          'General Considerations',
          'Phase Shift Oscillator',
          'Wien-Bridge Oscillator',
          'LC Oscillators',
          'Relaxation Oscillator',
          'Crystal Oscillators',
          'Illustrative Problems',
        ],
      },
    ],
    syllabusText:
      'Feedback Amplifiers: Introduction, The General Feedback Structure, Some Properties of Negative Feedback, The Four Basic Feedback Topologies, Series-Shunt, Series-Series, Shunt-Shunt, Shunt-Series.\n\nOscillators: General Considerations, Phase Shift Oscillator, Wien-Bridge Oscillator, LC Oscillators, Relaxation Oscillator, Crystal Oscillators, Illustrative Problems.',
    topics: [
      'General Feedback Structure & Properties of Negative Feedback',
      'Four Topologies: Series-Shunt, Series-Series, Shunt-Shunt, Shunt-Series',
      'Barkhausen Criterion, Phase-Shift & Wien-Bridge Oscillators',
      'LC (Hartley/Colpitts), Relaxation & Crystal Oscillators',
    ],
    hasFullStudio: false,
    keyFormulas: [
      'D = 1 + Aβ   |   Af = A / (1 + Aβ)   |   fHf = fH · (1 + Aβ)',
      '|Aβ| = 1,   ∠(Aβ) = 0° or 360°   (Barkhausen Criterion)',
      'fo(Wien) = 1 / (2πR·C)   |   fo(RC-3) = 1 / (2πR·C√6)   |   fo(LC) = 1 / (2π√(Leq · Ceq))',
    ],
    notes: [
      {
        heading: 'The Four Basic Negative Feedback Topologies',
        body: 'In Sedra & Smith notation (input mixing – output sampling): **Series-Shunt** (voltage amplifier: `Rif ↑, Rof ↓`), **Series-Series** (transconductance amplifier: `Rif ↑, Rof ↑`), **Shunt-Shunt** (transresistance amplifier: `Rif ↓, Rof ↓`), and **Shunt-Series** (current amplifier: `Rif ↓, Rof ↑`). All four scale impedances and bandwidth by the desensitivity factor `D = 1 + Aβ`.',
      },
      {
        heading: 'Sinusoidal Oscillators (RC, Wien-Bridge, LC & Crystal)',
        body: 'Sustained oscillations require Barkhausen’s condition `|Aβ| = 1` with `0°` net phase shift. **RC Phase-Shift** (`fo = 1 / (2πR·C√6)`, `|Av| ≥ 29`) and **Wien-Bridge** (`fo = 1 / (2πR·C)`, `Av = 3`) cover audio frequencies; **Hartley** and **Colpitts** LC oscillators operate at RF; **Piezoelectric Crystal** oscillators achieve ultra-high `Q` and ppm frequency stability.',
      },
      {
        heading: 'Relaxation Oscillators',
        body: 'Unlike linear LC/RC sinusoidal oscillators, **relaxation oscillators** generate non-sinusoidal (square, triangular, or sawtooth) waveforms by repeatedly charging and discharging a capacitor between two switching thresholds—commonly implemented with a Schmitt trigger and an RC feedback loop.',
      },
    ],
    tutorPrompts: [
      'How do I identify Series-Shunt vs Shunt-Shunt feedback in a BJT/MOSFET circuit?',
      'Why does a 3-stage RC Phase-Shift oscillator need minimum gain of 29?',
      'Walk me through an LC Colpitts oscillator numerical to find fo and startup gain',
    ],
  },
  {
    id: 'unit-4',
    code: 'Unit 4',
    unitNumber: 4,
    shortNumber: '4',
    title: 'Power Amplifiers',
    subtitle:
      'Class A (series, transformer, push-pull), 2nd harmonic distortion, Class B/AB/C, Power BJTs & MOS',
    syllabusSections: [
      {
        text: 'Power Amplifiers: Introduction, Class A amplifiers (Series fed, Transformer coupled, Push pull), Second Harmonic distortion, Class B amplifiers (Push pull, Complementary symmetry), Crossover distortion and Class AB operation, Class C amplifiers, Power BJTs, MOS power transistors.',
      },
    ],
    syllabusTopicGroups: [
      {
        groupTitle: 'Power Amplifiers',
        items: [
          'Introduction',
          'Class A Amplifiers (Series-Fed, Transformer-Coupled, Push-Pull)',
          'Second Harmonic Distortion',
          'Class B Amplifiers (Push-Pull, Complementary Symmetry)',
          'Crossover Distortion and Class AB Operation',
          'Class C Amplifiers',
          'Power BJTs',
          'MOS Power Transistors',
        ],
      },
    ],
    syllabusText:
      'Power Amplifiers: Introduction, Class A amplifiers (Series fed, Transformer coupled, Push pull), Second Harmonic distortion, Class B amplifiers (Push pull, Complementary symmetry), Crossover distortion and Class AB operation, Class C amplifiers, Power BJTs, MOS power transistors.',
    topics: [
      'Class A Amplifiers (Series-Fed, Transformer-Coupled, Push-Pull)',
      'Second Harmonic Distortion (D2)',
      'Class B Push-Pull, Complementary Symmetry & Class AB',
      'Class C Amplifiers, Power BJTs & MOS Power Transistors',
    ],
    hasFullStudio: false,
    keyFormulas: [
      'η = (PAC / PDC) × 100%   |   ηmax(A, Series) = 25%,   ηmax(A, Transformer) = 50%,   ηmax(B) = 78.5%',
      'D2 = [ ½(Imax + Imin) − IQ ] / (Imax − Imin) × 100%',
      'TJ − TA = PD · (θJC + θCS + θSA)',
    ],
    notes: [
      {
        heading: 'Class A, Second Harmonic Distortion & Push-Pull Cancellation',
        body: 'Class A stages conduct for `360°` (`ηmax = 25%` series-fed, `50%` transformer-coupled). Large-signal nonlinearity introduces **second harmonic distortion** `D2`, measurable via the three-point method from `Imax, Imin, IQ`. A balanced **push-pull** output stage inherently cancels all even-order harmonics (`2f, 4f, …`).',
      },
      {
        heading: 'Class B Complementary Symmetry, Crossover Distortion & Class AB',
        body: 'Complementary NPN/PNP Class B pairs eliminate bulky transformers and achieve up to `π/4 ≈ 78.5%` efficiency, but suffer a `±0.7 V` dead zone (**crossover distortion**). Biasing both devices slightly ON via a diode string or `VBE` multiplier creates **Class AB** operation with clean zero-crossings.',
      },
      {
        heading: 'Class C Amplifiers, Power BJTs & Power MOSFETs',
        body: '**Class C** amplifiers conduct for `< 180°` and rely on an LC tuned tank to reconstruct a pure sinusoid, reaching `> 85%` efficiency for RF transmitters. **Power BJTs** face secondary breakdown and thermal runaway, whereas **Power MOSFETs** (VMOS/DMOS) feature a positive temperature coefficient of `RDS(on)` that prevents thermal runaway and simplifies paralleling.',
      },
    ],
    tutorPrompts: [
      'Derive the 78.5% maximum efficiency of a Class B complementary symmetry amplifier',
      'How do we compute Second Harmonic Distortion D2 from Imax, Imin, and IQ?',
      'Compare Power BJTs vs Power MOSFETs regarding thermal runaway',
    ],
  },
  {
    id: 'unit-5',
    code: 'Unit 5',
    unitNumber: 5,
    shortNumber: '5',
    title: 'Tuned Amplifiers & Multivibrators',
    subtitle:
      'Single/double-tuned Q-factor, stagger & synchronous tuning, Bistable/Monostable/Astable & Schmitt trigger',
    syllabusSections: [
      {
        text: 'Tuned Amplifiers: Introduction, single Tuned Amplifiers - Q-factor, frequency response, Double Tuned Amplifiers - Q-factor, frequency response, Concept of stagger tuning and synchronous tuning.',
      },
      {
        text: 'Multivibrators: Analysis and Design of Bistable, Monostable, Astable Multivibrators and Schmitt trigger using Transistors.',
      },
    ],
    syllabusTopicGroups: [
      {
        groupTitle: 'Tuned Amplifiers',
        items: [
          'Introduction',
          'Single Tuned Amplifiers — Q-factor and Frequency Response',
          'Double Tuned Amplifiers — Q-factor and Frequency Response',
          'Concept of Stagger Tuning and Synchronous Tuning',
        ],
      },
      {
        groupTitle: 'Multivibrators',
        items: [
          'Analysis and Design of Bistable Multivibrator using Transistors',
          'Analysis and Design of Monostable Multivibrator using Transistors',
          'Analysis and Design of Astable Multivibrator using Transistors',
          'Schmitt Trigger using Transistors',
        ],
      },
    ],
    syllabusText:
      'Tuned Amplifiers: Introduction, single Tuned Amplifiers - Q-factor, frequency response, Double Tuned Amplifiers - Q-factor, frequency response, Concept of stagger tuning and synchronous tuning.\n\nMultivibrators: Analysis and Design of Bistable, Monostable, Astable Multivibrators and Schmitt trigger using Transistors.',
    topics: [
      'Single-Tuned & Double-Tuned RF Amplifiers (Q-Factor & Response)',
      'Synchronous Tuning vs. Stagger Tuning',
      'Transistor Bistable, Monostable & Astable Multivibrators',
      'Transistor Schmitt Trigger & Hysteresis',
    ],
    hasFullStudio: false,
    keyFormulas: [
      'fr = 1 / (2π√(L·C))   |   BW1 = fr / Qeff   |   BWn = BW1 · √(2^(1/n) − 1)',
      'T(astable) = T1 + T2 ≈ 0.693(R1·C1 + R2·C2)   |   T(mono) ≈ 0.693 · R · C',
      'VH = VUTP − VLTP   (Schmitt Trigger Hysteresis)',
    ],
    notes: [
      {
        heading: 'Single-Tuned, Double-Tuned, Synchronous & Stagger Tuning',
        body: 'Single-tuned amplifiers use a parallel RLC tank for bandpass selectivity (`BW = fr / Qeff`). Cascading `n` **synchronously tuned** stages shrinks bandwidth by `√(2^(1/n) − 1)`, whereas **double-tuned** (coupled LC tanks at critical coupling `kc = 1/Q`) and **stagger-tuned** stages (slightly offset center frequencies) achieve flatter passbands and steeper adjacent-channel rejection.',
      },
      {
        heading: 'Bistable, Monostable & Astable Transistor Multivibrators',
        body: 'Regenerative cross-coupled BJT switching circuits form three classic families: **Bistable** (2 stable states — binary flip-flop memory), **Monostable** (1 stable, 1 quasi-stable state — produces a fixed pulse width `T ≈ 0.693·R·C` per trigger), and **Astable** (0 stable states — free-running square-wave generator with `T = 0.693(R1·C1 + R2·C2)`).',
      },
      {
        heading: 'Transistor Schmitt Trigger',
        body: 'An emitter-coupled regenerative binary circuit that converts slow or noisy analog waveforms into crisp rectangular pulses. Positive feedback via the shared emitter resistor `RE` creates two distinct switching thresholds—Upper Trigger Point (`VUTP`) and Lower Trigger Point (`VLTP`)—providing noise-immune **hysteresis** (`VH = VUTP − VLTP`).',
      },
    ],
    tutorPrompts: [
      'Compare Double-Tuned critical coupling vs Stagger Tuning for RF IF strips',
      'Walk me through designing a transistor Astable Multivibrator for 1 kHz square wave',
      'How does the shared emitter resistor RE create hysteresis in a BJT Schmitt Trigger?',
    ],
  },
];
