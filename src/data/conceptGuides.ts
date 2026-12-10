export type ConceptGuideDiagramId =
  | 'amplifier-block'
  | 'amplification-wave'
  | 'frequency-response'
  | 'phase-response'
  | 'impedance-matching'
  | 'thd-spectrum'
  | 'imd-spectrum'
  | 'hybrid-pi-model'
  | 'dependent-sources'
  | 'miller-effect';

export interface ConceptGuideSection {
  id: string;
  heading: string;
  paragraphs: string[];
  keyPoints?: string[];
  formula?: string;
  formulaLabel?: string;
  analogy?: string;
  diagramId?: ConceptGuideDiagramId;
}

export interface TopicConceptGuideData {
  topicId: string;
  tagline?: string;
  sections: ConceptGuideSection[];
}

/**
 * Instructor-curated Concept Guide content for each topic.
 * Add sections here as the instructor provides the basic explanation for each topic.
 */
export const CONCEPT_GUIDES: Record<string, TopicConceptGuideData> = {
  '1.1': {
    topicId: '1.1',
    tagline:
      'Foundational definitions of an amplifier, amplification, frequency response, phase response, and impedance matching before analyzing multistage circuits.',
    sections: [
      {
        id: 't11-amplifier',
        heading: 'What Is an Amplifier?',
        paragraphs: [
          'An amplifier is an electronic circuit that accepts a weak input signal (voltage, current, or power) from a source such as a microphone, sensor, or antenna and produces a much stronger, faithful replica of that signal at its output load (such as a speaker, display, or next circuit stage).',
          'Because energy cannot be created out of nothing, an amplifier always uses an active semiconductor device (such as a BJT, FET, or Op-Amp) powered by an external DC power supply (`VCC` or `VDD`). The weak AC input signal simply acts as a control signal that regulates how much DC supply power is delivered to the load.',
        ],
        keyPoints: [
          'Active device (BJT, MOSFET, or IC Op-Amp) is mandatory—passive resistors, capacitors, and inductors alone cannot provide net power gain.',
          'External DC supply (`VCC`) supplies the actual energy needed to boost the output signal; proper DC biasing sets the operating point (`Q`-point).',
          'Key terminal characteristics include Input Resistance (`Ri`), Output Resistance (`Ro`), and Gain (`Av`, `Ai`, or `Ap`).',
        ],
        analogy:
          'Think of a water valve on a pressurized pipe: a tiny turn of your hand (weak input signal) controls a powerful stream of water drawn from the main tank (DC power supply).',
        diagramId: 'amplifier-block',
      },
      {
        id: 't11-amplification',
        heading: 'What Is Amplification?',
        paragraphs: [
          'Amplification is the process of increasing the amplitude (strength) of a time-varying signal while preserving its exact waveform shape. Ideally, every instant of the output waveform is a constant multiple of the input waveform, with no clipping, flattening, or added frequencies.',
          'Depending on what quantity is being boosted, amplification is measured by Voltage Gain (`Av = vo / vi`), Current Gain (`Ai = io / ii`), or Power Gain (`Ap = Po / Pi = Av · Ai`). In practice, engineers often express gain in decibels (`dB`) so that multistage gains add directly instead of multiplying.',
        ],
        formulaLabel: 'Ideal Linear Amplification & Decibel Voltage Gain',
        formula: 'vo(t) = Av · vi(t)   |   Av(dB) = 20·log10(|Av|)',
        keyPoints: [
          'Shape preservation is essential: any unwanted alteration in waveform shape between `vi(t)` and `vo(t)` is called distortion.',
          'When `|Av| > 1` (i.e. `Av(dB) > 0 dB`), the signal is amplified; when `|Av| < 1` (`Av(dB) < 0 dB`), the signal is attenuated.',
          'A negative voltage gain (such as `Av = −50`) means the signal is amplified 50 times and inverted by 180°—not weakened.',
        ],
        analogy:
          'Like using a clean projector lens on a photograph: the picture becomes much larger on the screen, yet every line, proportion, and detail stays faithful to the original.',
        diagramId: 'amplification-wave',
      },
      {
        id: 't11-frequency-response',
        heading: 'Frequency Response',
        paragraphs: [
          'The frequency response of an amplifier is a graph showing how its voltage gain magnitude (`|Av(f)|`, usually plotted in decibels against a logarithmic frequency axis) changes as the input signal frequency `f` varies from very low frequencies to very high frequencies.',
          'Real amplifiers cannot maintain constant gain from DC (`0 Hz`) to infinity. Because of external coupling and bypass capacitors at low frequencies and internal transistor capacitances at high frequencies, every AC-coupled amplifier exhibits three distinct operating regions: Low-Frequency Roll-Off, Flat Midband, and High-Frequency Roll-Off.',
        ],
        formulaLabel: '−3 dB Cutoff Condition & Amplifier Bandwidth',
        formula: '|Av(fL)| = |Av(fH)| = 0.707 · Avmid   |   BW = fH − fL',
        keyPoints: [
          'Low-Frequency Region (`f < fL`): Coupling (`CC`) and bypass (`CE`) capacitors have large reactance (`XC = 1 / (2πf·C)`), blocking part of the signal and causing gain to drop as frequency decreases.',
          'Midband Region (`fL < f < fH`): External capacitors act like short circuits while internal transistor capacitances act like open circuits—gain stays flat and maximum at `Avmid`.',
          'High-Frequency Region (`f > fH`): Internal transistor junction capacitances (`Cπ`, `Cµ`) and stray wiring capacitances develop low reactance, shunting high-frequency signal current to ground so gain rolls off.',
          'Bandwidth (`BW = fH − fL`) is the useful frequency range between the lower (`fL`) and upper (`fH`) half-power (−3 dB) cutoff frequencies.',
        ],
        analogy:
          'Like human hearing (`20 Hz` to `20 kHz`): sounds in the comfortable middle range are heard clearly at full volume, while extremely deep rumbles and ultra-high whistles fade away.',
        diagramId: 'frequency-response',
      },
      {
        id: 't11-phase-response',
        heading: 'Phase Response',
        paragraphs: [
          'The phase response of an amplifier is a graph showing how the phase angle `φ(f) = ∠Av(f)` between the output waveform and the input waveform changes with frequency `f`. In time-domain terms, phase shift tells us how much the output waveform is shifted earlier (phase lead) or later (phase lag) relative to the input.',
          'In a standard single-stage inverting amplifier (such as a Common-Emitter BJT stage), the output is inverted by a steady `180°` across the entire midband. However, near the lower cutoff frequency `fL`, coupling and bypass capacitors introduce phase lead (shifting phase above `180°`), while near the upper cutoff frequency `fH`, internal transistor capacitances introduce phase lag (shifting phase below `180°`).',
        ],
        formulaLabel: 'Cutoff Phase Shift & Distortionless Delay Condition',
        formula: 'φ(fL) = 180° + 45° = 225°   |   φ(fH) = 180° − 45° = 135°',
        keyPoints: [
          'At the lower cutoff frequency `fL`, a single dominant low-frequency RC network adds `+45°` phase lead (approaching `+90°` well below `fL`).',
          'Across the midband (`fL ≪ f ≪ fH`), phase shift remains nearly constant (`180°` for an inverting stage, `0°` for a non-inverting stage).',
          'At the upper cutoff frequency `fH`, a single dominant high-frequency RC network adds `−45°` phase lag (approaching `−90°` well above `fH`).',
          'Why phase matters: complex signals (speech, music, pulses) contain many frequencies at once—if different frequencies suffer unequal time delays, the output waveform warps even when gain magnitude is flat (phase distortion).',
        ],
        analogy:
          'Like runners in a relay team crossing a finish line: if every frequency component is delayed by the same time, the waveform keeps its exact shape; if high frequencies lag behind low ones, the combined wave gets scrambled.',
        diagramId: 'phase-response',
      },
      {
        id: 't11-impedance-matching',
        heading: 'Impedance Matching',
        paragraphs: [
          'Impedance matching is the practice of adjusting the input resistance (`Ri`) and output resistance (`Ro`) of an amplifier—or inserting a matching network such as a coupling transformer or buffer stage—so that signal energy transfers efficiently from a source (`vs`, `Rs`) into the amplifier and from the amplifier into its load (`RL`).',
          'In Electronic Circuit Analysis, engineers distinguish between two complementary matching goals depending on the stage’s job: (1) **Maximum Power Transfer Matching** (`RL = Ro`, or complex conjugate matching `ZL = Zo*` in AC circuits), used when driving power loads like loudspeakers or Radio Frequency (RF) antennas; and (2) **Maximum Voltage Transfer (“Bridging”)** (`Ri ≫ Rs` and `Ro ≪ RL`), used between cascaded voltage-amplifier stages so almost 100% of the signal voltage transfers without loading loss.',
        ],
        formulaLabel: 'Maximum Power Transfer vs. Voltage Bridging Conditions',
        formula: 'Power Match: RL = Ro  ⇒  Pmax = voc^2 / (4·Ro)   |   Voltage Bridging: Ri ≫ Rs , Ro ≪ RL',
        keyPoints: [
          'Maximum Power Transfer Theorem: For a resistive amplifier output (`Ro`), load power `PL` peaks at `100%` of `Pmax` strictly when `RL = Ro` (at `50%` electrical efficiency). For reactive AC impedances, setting `ZL = Zo*` cancels out inductive and capacitive reactances.',
          'Why Mismatch Wastes Power: Driving an `RL = 8 Ω` speaker directly from a transistor stage with `Ro = 800 Ω` delivers less than `4%` of available power; inserting a `10 : 1` transformer reflects `R\'L = (N1/N2)^2 · RL = 10^2 × 8 Ω = 800 Ω = Ro`, achieving an exact `100%` match.',
          'Voltage Bridging Between Stages: In multistage voltage amplifiers, the goal is maximum voltage (`vL = voc · RL / (Ro + RL)`), not power—so designers make the next stage’s input resistance `Ri2 ≫ Ro1` (ideally `≥ 10×`) to prevent inter-stage loading.',
          'Common Matching Techniques: Coupling transformers (`R\'L = a^2 · RL`), Common-Collector (Emitter-Follower) buffer stages (high `Ri`, very low `Ro`), and LC matching networks in Radio Frequency (RF) circuits.',
        ],
        analogy:
          'Think of a bicycle’s gear chain: pedaling uphill in the wrong gear wastes effort (impedance mismatch), whereas shifting gears matches your pedaling force to the wheel load so maximum power reaches the road—just as a transformer or buffer matches an amplifier to its load.',
        diagramId: 'impedance-matching',
      },
    ],
  },
  '1.2': {
    topicId: '1.2',
    tagline:
      'Understanding the four fundamental controlled (dependent) sources—VCVS, VCCS, CCCS, and CCVS—and how their diamond circuit symbols represent the four basic classes of electronic amplifiers.',
    sections: [
      {
        id: 't12-dependent-sources',
        heading: 'The Four Controlled (Dependent) Sources & Their Circuit Symbols',
        paragraphs: [
          'Unlike an ordinary battery or signal generator (an **independent source**, drawn as a circle) whose value stays fixed, a **controlled (dependent) source**—always drawn as a **diamond**—produces an output voltage or current whose strength depends on a voltage or current measured somewhere else in the circuit. Every transistor and amplifier model relies on one of these four diamond symbols.',
          'Read each name in two halves: **[What acts as the control knob]** — controlled — **[What the diamond produces]**. A diamond with `+` and `−` signs inside always produces a **voltage**; a diamond with an **arrow** inside always produces a **current**. Together, these four dependent sources define the four fundamental amplifier classes: Voltage, Transconductance, Current, and Transresistance amplifiers.',
        ],
        formulaLabel: 'The Four Controlled-Source Equations',
        formula: 'VCVS: vo = Av·vi   |   VCCS: io = gm·vi   |   CCCS: io = Ai·ii   |   CCVS: vo = Rm·ii',
        keyPoints: [
          '**Voltage-Controlled Voltage Source (VCVS)** (`vo = Av · vi`): A voltage at the input controls a voltage at the output (diamond with `+`/`−`). Models a standard **Voltage Amplifier** such as an Operational Amplifier (Op-Amp) or audio preamplifier.',
          '**Voltage-Controlled Current Source (VCCS)** (`io = gm · vi`): A voltage at the input controls a current at the output (diamond with arrow). Models a **Transconductance Amplifier**, a Metal-Oxide-Semiconductor Field-Effect Transistor (MOSFET), and the Bipolar Junction Transistor (BJT) Hybrid-π model (`ic = gm · vπ`).',
          '**Current-Controlled Current Source (CCCS)** (`io = Ai · ii`): A current at the input controls a current at the output (diamond with arrow). Models a **Current Amplifier** and the classic BJT current-gain view (`ic = β · ib`).',
          '**Current-Controlled Voltage Source (CCVS)** (`vo = Rm · ii`): A current at the input controls a voltage at the output (diamond with `+`/`−`). Models a **Transresistance (Transimpedance) Amplifier**, widely used to convert tiny photodiode sensor currents into usable voltages.',
        ],
        analogy:
          'Think of a dimmer switch vs. a water valve: the **control half** is whether you turn a knob with voltage (`vi`) or push a lever with current (`ii`), and the **source half** is whether the output delivers steady pressure (voltage `+`/`−`) or steady flow rate (current arrow).',
        diagramId: 'dependent-sources',
      },
    ],
  },
  '1.3': {
    topicId: '1.3',
    tagline:
      'Clear, first-principles guide to Total Harmonic Distortion (THD), Intermodulation Distortion (IMD), and Miller Capacitance (the main cause of high-frequency amplitude and phase distortion).',
    sections: [
      {
        id: 't13-thd',
        heading: 'Total Harmonic Distortion (THD)',
        paragraphs: [
          'Total Harmonic Distortion (THD) measures how much a nonlinear amplifier warps a single pure sinusoidal input signal (`f1`) by creating unwanted integer-multiple frequencies called harmonics (`2f1`, `3f1`, `4f1`, ...). Ideally, feeding a pure `1 kHz` sine wave into an amplifier should produce ONLY a stronger `1 kHz` sine wave at the output.',
          'Whenever the transistor operates over a curved region of its transfer characteristic (such as the exponential BJT `iC`–`vBE` curve) or clips against its Cutoff/Saturation supply rails, the distorted output current splits into a sum of sine waves: `iC(t) = ICQ + I1·cos(ωt) + I2·cos(2ωt) + I3·cos(3ωt) + I4·cos(4ωt) + ···`. Here `I1` is the amplitude (height) of the wanted original frequency (`f1`), while `I2`, `I3`, `I4` are the amplitudes of the unwanted 2nd (`2f1`), 3rd (`3f1`), and 4th (`4f1`) harmonics. Dividing each harmonic by the fundamental gives `D2 = I2 / I1`, `D3 = I3 / I1`, `D4 = I4 / I1` (or identically `V2 / V1`, `V3 / V1` using output voltages across load `RL`), and THD combines them using root-sum-square.',
        ],
        formulaLabel: 'Total Harmonic Distortion (THD) & Distorted Output Power',
        formula: 'D = √(D2^2 + D3^2 + D4^2 + ···)   |   PT = P1 · (1 + D^2)',
        keyPoints: [
          'What `I1, I2, I3, I4` mean: They are simply the strengths (amplitudes) of the output current at `1×`, `2×`, `3×`, and `4×` the input frequency (`I1` = wanted signal at `f1`; `I2, I3, I4` = unwanted harmonic noise at `2f1, 3f1, 4f1`). Voltage amplitudes `V1, V2, V3, V4` give the exact same ratios.',
          'Worked Example: If an output contains `D2 = 6%` (2nd harmonic) and `D3 = 8%` (3rd harmonic), then `THD = √(6^2 + 8^2) = √100 = 10%` (not `14%`).',
          'Even Harmonics (`D2, D4`): Caused by asymmetric distortion—such as an off-center quiescent operating point (Q-point) clipping one peak more than the other, or smooth exponential BJT curvature.',
          'Odd Harmonics (`D3, D5`): Caused by symmetric distortion—such as overdriving a centered Q-point so both top and bottom peaks clip equally, or Class B crossover dead-zone distortion.',
          'How to reduce THD: Keep the Q-point centered (`VCEQ ≈ VCC / 2`), limit input signal swing, use balanced push-pull stages (cancels even harmonics), and apply negative feedback.',
        ],
        analogy:
          'Think of plucking a single clean guitar string (`1 kHz`): an ideal amplifier makes that exact note louder, whereas high THD makes the string rattle and buzz with extra higher-pitched overtones (`2 kHz, 3 kHz, 4 kHz`).',
        diagramId: 'thd-spectrum',
      },
      {
        id: 't13-imd',
        heading: 'Intermodulation Distortion (IMD)',
        paragraphs: [
          'Intermodulation Distortion (IMD) occurs when two or more frequencies (`f1` and `f2`) pass through a nonlinear amplifier at the same time. Because real music, human speech, and radio broadcasts always contain multiple simultaneous frequencies, the nonlinear transfer curve multiplies the input tones together (cross-modulation) and invents brand-new sum and difference frequencies (`f1 ± f2`, `2f1 − f2`, `2f2 − f1`) that are NOT harmonics of either original tone.',
          'Think of the amplifier passband (say `9.8` to `10.3 MHz`) as the “open doorway” of an output bandpass filter. Ordinary harmonics (`2f1 = 20.0 MHz`) land miles outside that doorway, so the filter blocks them effortlessly. By contrast, 3rd-order Intermodulation Distortion (`2f1 − f2 = 9.9 MHz` and `2f2 − f1 = 10.2 MHz`) lands only `0.1 MHz` away—shoulder-to-shoulder inside the exact same open doorway! Because real filters have sloping walls rather than razor-sharp vertical brick walls, narrowing the filter to block `9.9 MHz` and `10.2 MHz` slices straight into—and crushes—the wanted `10.0 MHz` and `10.1 MHz` channels too.',
        ],
        formulaLabel: '2nd-Order & In-Band 3rd-Order Intermodulation Frequencies',
        formula: 'f2 − f1 ,  f1 + f2   |   2f1 − f2 ,  2f2 − f1',
        keyPoints: [
          'Why Filters Cannot Remove 3rd-Order IMD (See Panels A & B Above): A normal passband filter blocks `20.0 MHz` easily while letting `9.9` and `10.2 MHz` sneak in; tightening the filter to chop `9.9` and `10.2 MHz` also cuts down the wanted `10.0` and `10.1 MHz` channels.',
          'Why Audio Engineers Care: Unlike harmonics (which are exact musical octaves/fifths), IMD produces non-musical sum/difference tones that sound harsh, muddy, and fatiguing.',
          'Key Difference from THD: THD is tested with ONE sine wave (`f1`) and produces integer multiples (`2f1, 3f1`); IMD is tested with TWO sine waves (`f1, f2`) and produces cross-multiplied sidebands (`2f1 − f2, 2f2 − f1`).',
          'How to reduce IMD: Operate strictly within the linear region, avoid overdriving the input stage, maintain a high Third-Order Intercept Point (IP3), and apply negative feedback.',
        ],
        analogy:
          'Imagine two nearby radio stations broadcasting at `10.0 MHz` and `10.1 MHz`: IMD makes those two signals collide inside a nonlinear receiver and create phantom ghost stations at `9.9 MHz` and `10.2 MHz` that jam neighboring channels.',
        diagramId: 'imd-spectrum',
      },
      {
        id: 't13-miller',
        heading: 'Miller Capacitance (In Simple Terms)',
        paragraphs: [
          'Every real Bipolar Junction Transistor (BJT) or Metal-Oxide-Semiconductor Field-Effect Transistor (MOSFET) has a tiny built-in capacitor (`Cµ`, typically just `2 pF`) sitting directly between its **input** and its **output**. Normally, a `2 pF` capacitor is so tiny you would barely notice it.',
          'However, in an inverting amplifier (like a Common-Emitter stage with gain `Av = −50`), whenever the input goes **up** by `+1 mV`, the output swings **down** by `−50 mV`. Because the two sides of that tiny capacitor move in **opposite directions**, the total voltage across it becomes `51 mV` instead of just `1 mV`. Because the input now has to charge a `51×` bigger voltage swing, that tiny `2 pF` capacitor acts like a **giant `102 pF` capacitor** connected right at the input! This magnified input capacitance is called **Miller Capacitance (`CM,in`)**, and it drains away high-frequency signals—causing the amplifier’s gain to drop much earlier at high frequencies.',
        ],
        formulaLabel: 'Simple Miller Capacitance Rule (Inverting Amplifier)',
        formula: 'CM,in = Cµ · (1 + |Av|)   |   Example: 2 pF × (1 + 50) = 102 pF',
        keyPoints: [
          'Tiny Capacitor Acts Giant: Multiplying `Cµ` by `(1 + |Av|)` turns a tiny `2 pF` internal capacitor into a big `102 pF` load at the input.',
          'Why It Happens: Input moves up while output flips down (`180°` inversion), stretching the voltage across `Cµ` by `(1 + |Av|)` times.',
          'Why It Hurts Speed: A big capacitor at the input lets fast (high-frequency) signals leak to ground, lowering the amplifier’s upper cutoff frequency (`fH`).',
          'Simple Fix: Keep the voltage gain of the first transistor low (using a **Cascode Amplifier**) so `Cµ` is never multiplied by a large number.',
        ],
        analogy:
          'Imagine holding one end of a rubber band while a friend holds the other end: if you pull your side `1 cm` left and your friend yanks their side `50 cm` right, the band stretches `51 cm`—making a tiny rubber band feel `51×` heavier to pull!',
        diagramId: 'miller-effect',
      },
    ],
  },
  '1.4': {
    topicId: '1.4',
    sections: [],
  },
  '1.5': {
    topicId: '1.5',
    tagline:
      'Beginner-friendly guide to the Linear AC Hybrid-π Model—why we replace a real transistor with simple circuit elements for Alternating Current (AC) analysis, and what every symbol means.',
    sections: [
      {
        id: 't15-hybrid-pi',
        heading: 'Linear AC Hybrid-π Model (What It Is For & What Each Part Means)',
        paragraphs: [
          'A real Bipolar Junction Transistor (BJT) is a nonlinear semiconductor device, so you cannot directly apply Ohm’s Law (`V = I · R`) to a transistor symbol to calculate Alternating Current (AC) voltage gain (`Av`), input resistance (`Ri`), or output resistance (`Ro`). For tiny AC input signals (typically a few millivolts), the transistor behaves almost like a straight line around its Direct Current (DC) operating point. The **Linear AC Hybrid-π Model** takes advantage of this by swapping the BJT symbol (`B`, `C`, `E`) for simple resistors and one controlled current source—turning the entire amplifier into an ordinary circuit you can solve with basic Ohm’s Law, Kirchhoff’s Voltage Law (KVL), and Kirchhoff’s Current Law (KCL).',
          'Why is it called **"Hybrid-π"**? First, it is **Hybrid** because it mixes both resistance (`rπ`, `ro`) and transconductance (`gm`) in one compact picture. Second, when high-frequency internal transistor capacitances (`Cπ` across `B–E` and `Cµ` bridging `B–C`) are drawn in, the components physically form the shape of the Greek letter **π** (pi). Every value inside this AC model is set directly by the DC collector current `IC` that you already calculated in DC bias analysis.',
        ],
        formulaLabel: 'Core Hybrid-π AC Model Values (Set Directly by DC Collector Current IC)',
        formula: 'gm = IC / VT   |   rπ = β / gm   |   ro = VA / IC   (VT ≈ 26 mV at 300 K)',
        keyPoints: [
          '`B`, `C`, `E` Terminals: The exact same Base, Collector, and Emitter pins of the real transistor. In a Common-Emitter amplifier, `E` is the common bottom line shared by both input and output.',
          '`rπ` (Base–Emitter Input Resistance): The AC resistance seen looking into the Base (`rπ = β / gm`, typically `1 kΩ` to `3 kΩ`). It shows how much AC base current `ib` flows for a given input voltage.',
          '`vπ` (Input Control Voltage across `rπ`): The tiny AC signal voltage actually appearing between Base and Emitter (`vπ = vbe`). Think of `vπ` as the “control knob” that tells the transistor how much to amplify.',
          '`gm · vπ` (Controlled Current Source from `C` to `E`): The amplifying heart of the transistor. Whenever a tiny AC voltage `vπ` appears across `rπ`, this diamond source pulls a much larger AC current `ic = gm · vπ` downward into the Collector (`gm` is transconductance in `mA/V`, measuring how strongly input voltage controls output current).',
          '`ro` (Internal Output Resistance across `C`–`E`): Accounts for a slight upward tilt in the transistor’s output curves (`ro = VA / IC`, typically `50 kΩ` to `100 kΩ`). Because `ro` is usually much larger than the collector resistor `RC`, it is drawn dashed and often ignored in basic hand calculations.',
        ],
        analogy:
          'Think of replacing a complex car engine with a simple throttle rule for small pedal movements: instead of calculating internal combustion physics, you just use one input stiffness (`rπ` — how hard the pedal pushes back) and one multiplier (`gm` — how much extra thrust you get for a tiny nudge `vπ`).',
        diagramId: 'hybrid-pi-model',
      },
    ],
  },
  '1.6': {
    topicId: '1.6',
    sections: [],
  },
  '1.7': {
    topicId: '1.7',
    sections: [],
  },
  '1.8': {
    topicId: '1.8',
    sections: [],
  },
  '1.9': {
    topicId: '1.9',
    sections: [],
  },
  '1.10': {
    topicId: '1.10',
    sections: [],
  },
  '1.11': {
    topicId: '1.11',
    sections: [],
  },
  '1.12': {
    topicId: '1.12',
    sections: [],
  },
};
