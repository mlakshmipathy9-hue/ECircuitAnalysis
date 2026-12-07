export type ConceptGuideDiagramId =
  | 'amplifier-block'
  | 'amplification-wave'
  | 'frequency-response'
  | 'phase-response';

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
      'Foundational definitions of an amplifier, amplification, frequency response, and phase response before analyzing multistage circuits.',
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
          'Low-Frequency Region (`f < fL`): Coupling (`CC`) and bypass (`CE`) capacitors have large reactance (`XC = 1 / 2πfC`), blocking part of the signal and causing gain to drop as frequency decreases.',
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
    ],
  },
  '1.2': {
    topicId: '1.2',
    sections: [],
  },
  '1.3': {
    topicId: '1.3',
    sections: [],
  },
  '1.4': {
    topicId: '1.4',
    sections: [],
  },
  '1.5': {
    topicId: '1.5',
    sections: [],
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
