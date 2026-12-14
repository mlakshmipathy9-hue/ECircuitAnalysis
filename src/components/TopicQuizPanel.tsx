import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  MessageSquare,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { RichMathText } from './MathFormula';

interface QuizQuestion {
  id: string;
  tag: 'Conceptual' | 'Analytical' | 'Exam Favorite';
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}

const TOPIC_QUIZZES: Record<string, QuizQuestion[]> = {
  '1.1': [
    {
      id: 't11-q1',
      tag: 'Conceptual',
      prompt:
        'Why do practical electronic systems cascade multiple amplifier stages instead of building all voltage gain in one BJT stage?',
      options: [
        { id: 'a', label: 'A single stage cannot amplify AC signals.' },
        {
          id: 'b',
          label: 'A single BJT stage is limited in maximum practical gain, input/output impedance matching, and gain-bandwidth product.',
        },
        { id: 'c', label: 'Multiple stages always consume less DC power than one stage.' },
        { id: 'd', label: 'A single stage cannot be biased from a DC supply.' },
      ],
      correctId: 'b',
      explanation:
        'Practical multistage amplifiers split roles across stages—high input resistance at the front, voltage gain in the middle, and low output resistance at the output—overcoming single-stage gain and impedance limits.',
    },
    {
      id: 't11-q2',
      tag: 'Analytical',
      prompt:
        'Three cascaded amplifier stages have individual voltage gains of `|Av1| = 10`, `|Av2| = 20`, and `|Av3| = 5`. What is the overall linear gain and overall decibel gain?',
      options: [
        { id: 'a', label: '`35 V/V` and `30.9 dB`' },
        { id: 'b', label: '`1000 V/V` and `60 dB`' },
        { id: 'c', label: '`1000 V/V` and `30 dB`' },
        { id: 'd', label: '`200 V/V` and `46 dB`' },
      ],
      correctId: 'b',
      explanation:
        'Linear voltage gains multiply: `|Av(total)| = 10 × 20 × 5 = 1000 V/V`. In decibels, `Av(dB) = 20·log10(1000) = 60 dB` (equivalently `20 + 26 + 14 = 60 dB`).',
    },
    {
      id: 't11-q3',
      tag: 'Conceptual',
      prompt:
        'In decibel notation, if Stage 1 provides `+24 dB`, Stage 2 provides `+18 dB`, and an inter-stage loss drops `-6 dB`, what is the net overall gain?',
      options: [
        { id: 'a', label: '`+36 dB`' },
        { id: 'b', label: '`+48 dB`' },
        { id: 'c', label: '`+72 dB`' },
        { id: 'd', label: '`+12 dB`' },
      ],
      correctId: 'a',
      explanation:
        'Because logarithms turn multiplication into addition, dB gains and losses simply add algebraically: `24 + 18 − 6 = +36 dB`.',
    },
    {
      id: 't11-q4',
      tag: 'Exam Favorite',
      prompt:
        'To maximize **voltage** transfer from a signal source (`Rsig`) into an amplifier (`Ri`), and from the amplifier (`Ro`) to a load (`RL`), the ideal conditions are:',
      options: [
        { id: 'a', label: '`Ri ≪ Rsig` and `Ro ≫ RL`' },
        { id: 'b', label: '`Ri ≫ Rsig` and `Ro ≪ RL`' },
        { id: 'c', label: '`Ri = Rsig` and `Ro ≫ RL`' },
        { id: 'd', label: '`Ri = 0` and `Ro = ∞`' },
      ],
      correctId: 'b',
      explanation:
        'By the voltage-divider rule, `vi = vs · [Ri / (Rsig + Ri)]` approaches `vs` when `Ri ≫ Rsig`, and `vL = voc · [RL / (Ro + RL)]` approaches `voc` when `Ro ≪ RL`.',
    },
    {
      id: 't11-q5',
      tag: 'Conceptual',
      prompt:
        'What is the standard definition of the `−3 dB` bandwidth (`BW`) of a midband AC amplifier?',
      options: [
        { id: 'a', label: 'The frequency range between `fL` and `fH` where voltage gain remains within `70.7%` (`1/√2`) of midband gain.' },
        { id: 'b', label: 'The frequency range where voltage gain drops to `0 V/V`.' },
        { id: 'c', label: 'The sum `fL + fH`.' },
        { id: 'd', label: 'The frequency at which output power doubles.' },
      ],
      correctId: 'a',
      explanation:
        'At `fL` and `fH`, power drops by half (`−3 dB`) and voltage magnitude drops to `1/√2 ≈ 0.707` of its midband value. Bandwidth is `BW = fH − fL`.',
    },
  ],
  '1.2': [
    {
      id: 't12-q1',
      tag: 'Conceptual',
      prompt:
        'Which BJT configuration provides **both** high voltage gain and high current gain along with a `180°` phase inversion?',
      options: [
        { id: 'a', label: 'Common-Base (CB)' },
        { id: 'b', label: 'Common-Collector (CC / Emitter Follower)' },
        { id: 'c', label: 'Common-Emitter (CE)' },
        { id: 'd', label: 'Common-Drain (CD)' },
      ],
      correctId: 'c',
      explanation:
        'The Common-Emitter (CE) amplifier is the only single-BJT configuration with large voltage gain, large current gain, and `180°` phase inversion.',
    },
    {
      id: 't12-q2',
      tag: 'Exam Favorite',
      prompt:
        'Match the operating class to its conduction angle (`θ`) during a `360°` sinusoidal input cycle:',
      options: [
        { id: 'a', label: 'Class A: `180°`, Class B: `360°`, Class C: `> 180°`' },
        { id: 'b', label: 'Class A: `360°`, Class B: `180°`, Class AB: `180°–360°`, Class C: `< 180°`' },
        { id: 'c', label: 'Class A: `< 180°`, Class B: `180°`, Class C: `360°`' },
        { id: 'd', label: 'All classes conduct for `360°`.' },
      ],
      correctId: 'b',
      explanation:
        'Class A conducts for the full `360°` (highest linearity, lowest efficiency), Class B for `180°`, Class AB slightly more than `180°` to eliminate crossover distortion, and Class C for `< 180°` (used with tuned RF tanks).',
    },
    {
      id: 't12-q3',
      tag: 'Conceptual',
      prompt:
        'Why is a **Class D** amplifier capable of achieving `> 90%` power efficiency?',
      options: [
        { id: 'a', label: 'Its transistors stay biased at the exact midpoint of the DC load line.' },
        { id: 'b', label: 'Its output transistors operate as fast ON/OFF PWM switches, dissipating minimal power (`V·I ≈ 0`) in either state.' },
        { id: 'c', label: 'It uses an RC coupling capacitor at the speaker.' },
        { id: 'd', label: 'It amplifies only DC signals.' },
      ],
      correctId: 'b',
      explanation:
        'Class D switching amplifiers modulate audio into high-frequency PWM pulses so output devices are either fully OFF (`I ≈ 0`) or fully ON (`V ≈ 0`), keeping internal power loss tiny.',
    },
    {
      id: 't12-q4',
      tag: 'Conceptual',
      prompt:
        'A designer needs a buffer stage with **very high input resistance**, **very low output resistance**, and **non-inverting unity voltage gain (`Av ≈ +1`)**. Which configuration fits best?',
      options: [
        { id: 'a', label: 'Common-Emitter (CE)' },
        { id: 'b', label: 'Common-Base (CB)' },
        { id: 'c', label: 'Common-Collector (CC / Emitter Follower)' },
        { id: 'd', label: 'Class C Tuned Stage' },
      ],
      correctId: 'c',
      explanation:
        'The Common-Collector (Emitter Follower) offers high `Ri`, low `Ro`, and `Av ≈ +1` (`0°` phase), making it the classic impedance-matching buffer.',
    },
    {
      id: 't12-q5',
      tag: 'Analytical',
      prompt:
        'Which coupling method is mandatory when an amplifier must pass **DC (`0 Hz`) and ultra-low-frequency** thermocouple signals?',
      options: [
        { id: 'a', label: 'RC Coupling' },
        { id: 'b', label: 'Transformer Coupling' },
        { id: 'c', label: 'Direct Coupling' },
        { id: 'd', label: 'LC Tuned Coupling' },
      ],
      correctId: 'c',
      explanation:
        'Capacitors and transformers block DC (`f = 0 Hz`). Only **Direct Coupling** passes DC and slowly varying signals down to `0 Hz`.',
    },
  ],
  '1.3': [
    {
      id: 't13-q1',
      tag: 'Conceptual',
      prompt:
        'Which type of distortion creates **brand-new harmonic frequencies** (`2f, 3f, 4f, …`) that were NOT present in the original input sine wave?',
      options: [
        { id: 'a', label: 'Frequency (Amplitude) Distortion' },
        { id: 'b', label: 'Phase (Delay) Distortion' },
        { id: 'c', label: 'Nonlinear (Harmonic) Distortion' },
        { id: 'd', label: 'Thermal Noise' },
      ],
      correctId: 'c',
      explanation:
        'Linear distortions (frequency and phase) alter existing frequencies, whereas **nonlinear distortion** (transistor curvature or clipping) generates new harmonics (`2f, 3f, …`).',
    },
    {
      id: 't13-q2',
      tag: 'Analytical',
      prompt:
        'An amplifier outputs a fundamental tone `V1 = 10 V`, second harmonic `V2 = 0.6 V`, and third harmonic `V3 = 0.8 V`. What is the Total Harmonic Distortion (`THD`)?',
      options: [
        { id: 'a', label: '`14.0%`' },
        { id: 'b', label: '`10.0%`' },
        { id: 'c', label: '`1.4%`' },
        { id: 'd', label: '`6.0%`' },
      ],
      correctId: 'b',
      explanation:
        '`D2 = 0.6/10 = 6%`, `D3 = 0.8/10 = 8%`. Using root-sum-square, `THD = √(D2² + D3²) = √(6² + 8²) = √100 = 10.0%`.',
    },
    {
      id: 't13-q3',
      tag: 'Exam Favorite',
      prompt:
        'In a Common-Emitter amplifier, if the Q-point is biased **too close to cutoff** (`ICQ` too small), which part of a large sinusoidal output waveform clips first?',
      options: [
        { id: 'a', label: 'The positive output peaks clip flat near `+VCC`.' },
        { id: 'b', label: 'The negative output peaks clip flat near `VCE(sat)`.' },
        { id: 'c', label: 'Both peaks clip symmetrically at the same time.' },
        { id: 'd', label: 'No clipping occurs; only phase shifts.' },
      ],
      correctId: 'a',
      explanation:
        'Near cutoff, collector current hits `0 mA` during the negative input half-cycle, causing the inverted collector voltage `vCE = VCC − iC·RC` to flatten at the **positive peak** (`+VCC`).',
    },
    {
      id: 't13-q4',
      tag: 'Conceptual',
      prompt:
        'What condition must an amplifier’s phase response `φ(f)` satisfy across the passband to prevent **phase (delay) distortion** of a complex multi-frequency waveform?',
      options: [
        { id: 'a', label: 'Phase shift must vary **linearly** with frequency (`φ(f) = −2πf·τd`), giving constant group delay.' },
        { id: 'b', label: 'Phase shift must increase as `f²`.' },
        { id: 'c', label: 'Gain must roll off at `−40 dB/decade` inside the passband.' },
        { id: 'd', label: 'Phase must jump abruptly by `90°` at every harmonic.' },
      ],
      correctId: 'a',
      explanation:
        'When `φ(f)` is linear with `f`, all frequency components experience the exact same time delay `τd = −(1/2π)·(dφ/df)`, so the reconstructed waveform keeps its original shape.',
    },
    {
      id: 't13-q5',
      tag: 'Conceptual',
      prompt:
        'When two tones (`f1` and `f2`) pass through a nonlinear amplifier, unwanted sum and difference tones (`f1 ± f2`, `2f1 ± f2`) appear. What is this called?',
      options: [
        { id: 'a', label: 'Frequency Distortion' },
        { id: 'b', label: 'Intermodulation Distortion (IMD)' },
        { id: 'c', label: 'Crossover Linearization' },
        { id: 'd', label: 'Miller Multiplication' },
      ],
      correctId: 'b',
      explanation:
        'Nonlinear mixing of two or more input tones produces sum and difference sidebands known as **Intermodulation Distortion (IMD)**, which is especially troublesome in RF receivers and audio systems.',
    },
  ],
  '1.4': [
    {
      id: 't14-q1',
      tag: 'Conceptual',
      prompt:
        'What is the primary advantage of **RC Coupling** over Direct Coupling in discrete multi-stage audio amplifiers?',
      options: [
        { id: 'a', label: 'RC coupling passes `0 Hz` DC signals.' },
        { id: 'b', label: 'The coupling capacitor blocks DC, isolating each stage’s Q-point so thermal drift does not cascade.' },
        { id: 'c', label: 'RC coupling provides automatic impedance transformation like a transformer.' },
        { id: 'd', label: 'RC coupling uses zero capacitors.' },
      ],
      correctId: 'b',
      explanation:
        'In RC coupling, each capacitor acts as an open circuit to DC and a short to midband AC—giving clean DC isolation, low cost, compact size, and flat audio response.',
    },
    {
      id: 't14-q2',
      tag: 'Exam Favorite',
      prompt:
        'A transformer-coupled output stage drives an `RL = 8 Ω` speaker from a collector that requires an effective reflected load of `R\'L = 200 Ω`. What primary-to-secondary turns ratio (`N1 / N2`) is required?',
      options: [
        { id: 'a', label: '`25 : 1`' },
        { id: 'b', label: '`5 : 1`' },
        { id: 'c', label: '`16 : 1`' },
        { id: 'd', label: '`2 : 1`' },
      ],
      correctId: 'b',
      explanation:
        'Impedance reflects by the **square** of the turns ratio: `R\'L = (N1/N2)² · RL` ⇒ `N1/N2 = √(200 / 8) = √25 = 5 : 1`.',
    },
    {
      id: 't14-q3',
      tag: 'Conceptual',
      prompt:
        'Why is **Direct Coupling** the universal choice inside monolithic integrated circuits (such as Op-Amps)?',
      options: [
        { id: 'a', label: 'Large coupling capacitors and transformers cannot be fabricated economically on a silicon IC chip, and direct coupling amplifies down to DC.' },
        { id: 'b', label: 'Direct coupling eliminates all DC thermal drift automatically.' },
        { id: 'c', label: 'Direct coupling provides higher high-frequency attenuation.' },
        { id: 'd', label: 'Transistors on silicon cannot work with resistors.' },
      ],
      correctId: 'a',
      explanation:
        'Silicon ICs rely on direct coupling (paired with differential stages to cancel DC drift) because microfarad capacitors and magnetic cores are too huge to integrate on-chip.',
    },
    {
      id: 't14-q4',
      tag: 'Conceptual',
      prompt:
        'Which coupling scheme is best suited for **narrowband RF / IF selectivity** (amplifying one carrier frequency while rejecting adjacent channels)?',
      options: [
        { id: 'a', label: 'Direct Coupling' },
        { id: 'b', label: 'RC Coupling' },
        { id: 'c', label: 'LC Tuned / Double-Tuned Transformer Coupling' },
        { id: 'd', label: 'Resistive Attenuation' },
      ],
      correctId: 'c',
      explanation:
        'Resonant LC tanks peak sharply at `fr = 1 / (2π√(L·C))`, delivering high gain at the tuned RF/IF frequency and strong rejection outside the passband.',
    },
    {
      id: 't14-q5',
      tag: 'Conceptual',
      prompt:
        'Why does **Transformer Coupling** generally have a poorer frequency response than RC coupling in audio applications?',
      options: [
        { id: 'a', label: 'Transformers cannot pass AC signals.' },
        { id: 'b', label: 'Core losses, magnetizing inductance (`fL`), leakage inductance, and winding capacitance (`fH`) limit flat bandwidth and add cost/weight.' },
        { id: 'c', label: 'Transformers short-circuit the DC supply directly to ground.' },
        { id: 'd', label: 'Transformers invert DC bias into AC noise.' },
      ],
      correctId: 'b',
      explanation:
        'While transformers excel at impedance matching and power transfer, finite magnetizing inductance limits low frequencies and leakage inductance + inter-winding capacitance cause high-frequency roll-off and ringing.',
    },
  ],
  '1.5': [
    {
      id: 't15-q1',
      tag: 'Exam Favorite',
      prompt:
        'In a single-stage RC-coupled CE amplifier, what happens to the midband voltage gain `|Av|` if the emitter bypass capacitor `CE` is accidentally removed (open-circuited)?',
      options: [
        { id: 'a', label: 'Gain increases dramatically.' },
        { id: 'b', label: 'Gain drops sharply from `gm·(RC∥RL)` down to roughly `(RC∥RL) / RE` because `RE` is no longer bypassed for AC.' },
        { id: 'c', label: 'The DC Q-point shifts into saturation immediately.' },
        { id: 'd', label: 'The amplifier stops inverting phase.' },
      ],
      correctId: 'b',
      explanation:
        '`CE` does not affect DC bias, so the Q-point stays intact, but removing `CE` leaves `RE` in the AC emitter path, introducing heavy negative feedback that drastically lowers voltage gain (while increasing `Ri` and linearity).',
    },
    {
      id: 't15-q2',
      tag: 'Conceptual',
      prompt:
        'What causes the **low-frequency** roll-off (`f < fL`) and the **high-frequency** roll-off (`f > fH`) in an RC-coupled BJT amplifier?',
      options: [
        { id: 'a', label: 'Low: internal `Cπ, Cµ`; High: external `CC1, CC2, CE`.' },
        { id: 'b', label: 'Low: external coupling & bypass capacitors (`CC1, CC2, CE`); High: internal BJT junction & stray capacitances (`Cπ, Cµ, Cstray`).' },
        { id: 'c', label: 'Both cutoffs are caused purely by `RC` and `RL`.' },
        { id: 'd', label: 'Both cutoffs are caused purely by the DC power supply `+VCC`.' },
      ],
      correctId: 'b',
      explanation:
        'At low frequencies, `XC = 1/(2πfC)` of external capacitors becomes large and blocks signal; at high frequencies, tiny internal capacitances (`Cπ, Cµ`) shunt the AC signal to ground.',
    },
    {
      id: 't15-q3',
      tag: 'Analytical',
      prompt:
        'A CE stage has `gm = 40 mA/V`, `RC = 4 kΩ`, and `RL = 4 kΩ` (with `CE` fully bypassed and `ro` neglected). What is its midband voltage gain `Av`?',
      options: [
        { id: 'a', label: '`−160 V/V`' },
        { id: 'b', label: '`−80 V/V`' },
        { id: 'c', label: '`+80 V/V`' },
        { id: 'd', label: '`−320 V/V`' },
      ],
      correctId: 'b',
      explanation:
        'The effective AC collector load is `R\'L = RC ∥ RL = 4 kΩ ∥ 4 kΩ = 2 kΩ`. Therefore `Av = −gm · R\'L = −(40 mA/V)(2 kΩ) = −80 V/V`.',
    },
    {
      id: 't15-q4',
      tag: 'Conceptual',
      prompt:
        'In the voltage-divider biased CE stage (`R1, R2, RC, RE`), what is the midband input resistance `Ri` seen by the coupling capacitor `CC1`?',
      options: [
        { id: 'a', label: '`Ri = R1 + R2 + rπ`' },
        { id: 'b', label: '`Ri = R1 ∥ R2 ∥ rπ`' },
        { id: 'c', label: '`Ri = RC ∥ RL`' },
        { id: 'd', label: '`Ri = RE`' },
      ],
      correctId: 'b',
      explanation:
        'At midband AC, `+VCC` is AC ground, placing `R1` and `R2` in parallel from base to AC ground, directly in parallel with `rπ` (when `CE` shorts `RE` to AC ground).',
    },
    {
      id: 't15-q5',
      tag: 'Exam Favorite',
      prompt:
        'Among `CC1`, `CC2`, and `CE`, why does the **emitter bypass capacitor `CE`** typically require the **largest capacitance** (`µF`) to keep `fL` low?',
      options: [
        { id: 'a', label: 'Because `CE` sees the smallest equivalent Thévenin resistance (`re ≈ 1/gm`, often tens of ohms), requiring a much larger `C` for the same pole frequency.' },
        { id: 'b', label: 'Because `CE` must carry the full `VCC` voltage.' },
        { id: 'c', label: 'Because `CE` is in series with the load speaker.' },
        { id: 'd', label: 'Because `CE` controls the upper cutoff frequency `fH`.' },
      ],
      correctId: 'a',
      explanation:
        'Since `fLE = 1 / (2π · R_seen · CE)` and `R_seen ≈ re = 1/gm` is tiny (~`25 Ω` at `1 mA`), `CE` must be much larger than `CC1` or `CC2` (which see kilohms) to achieve the same low-frequency pole.',
    },
  ],
  '1.6': [
    {
      id: 't16-q1',
      tag: 'Exam Favorite',
      prompt:
        'In a 2-stage cascaded RC-coupled CE amplifier, Stage 1 has `RC1 = 4 kΩ` and Stage 2 has input resistance `Ri2 = 4 kΩ`. By what fraction does inter-stage loading reduce Stage 1’s gain compared to its unloaded gain?',
      options: [
        { id: 'a', label: 'No reduction (`100%` retained)' },
        { id: 'b', label: 'Cut in half (`50%` retained, `−6.0 dB` loading loss)' },
        { id: 'c', label: 'Reduced to `25%` (`−12 dB`)' },
        { id: 'd', label: 'Doubled (`+6.0 dB`)' },
      ],
      correctId: 'b',
      explanation:
        '`R\'L1 = RC1 ∥ Ri2 = 4 kΩ ∥ 4 kΩ = 2 kΩ = 0.5 · RC1`. Since `Av1(loaded) = −gm1 · R\'L1`, Stage 1 retains exactly `50%` of its unloaded gain (`20·log10(0.5) = −6.0 dB`).',
    },
    {
      id: 't16-q2',
      tag: 'Analytical',
      prompt:
        'Three identical non-interacting amplifier stages each have `fH1 = 200 kHz`. What is the cascaded upper `−3 dB` cutoff frequency `fH(3)`?',
      options: [
        { id: 'a', label: '`200 kHz`' },
        { id: 'b', label: '`128.8 kHz`' },
        { id: 'c', label: '`102.0 kHz`' },
        { id: 'd', label: '`66.7 kHz`' },
      ],
      correctId: 'c',
      explanation:
        'For `n = 3`, the bandwidth shrinkage factor is `√(2^(1/3) − 1) = √(1.26 − 1) ≈ 0.510`. Thus `fH(3) = 200 kHz × 0.510 ≈ 102.0 kHz`.',
    },
    {
      id: 't16-q3',
      tag: 'Analytical',
      prompt:
        'Two identical non-interacting stages each have `fL1 = 50 Hz`. When cascaded (`n = 2`), what is the new lower cutoff frequency `fL(2)`?',
      options: [
        { id: 'a', label: '`32.2 Hz` (lower cutoff drops)' },
        { id: 'b', label: '`50.0 Hz` (unchanged)' },
        { id: 'c', label: '`77.7 Hz` (lower cutoff rises: `50 / 0.644`)' },
        { id: 'd', label: '`100.0 Hz` (doubles)' },
      ],
      correctId: 'c',
      explanation:
        'Cascading narrows the passband from **both** ends: `fL(n) = fL1 / √(2^(1/n) − 1)`. For `n = 2`, `fL(2) = 50 Hz / 0.644 ≈ 77.7 Hz`.',
    },
    {
      id: 't16-q4',
      tag: 'Conceptual',
      prompt:
        'What is the net midband phase shift between input `vi` and output `vo` for a **4-stage** cascaded Common-Emitter amplifier?',
      options: [
        { id: 'a', label: '`0°` (In-Phase, since `4 × 180° = 720° ≡ 0°`)' },
        { id: 'b', label: '`180°` (Inverted)' },
        { id: 'c', label: '`90°` (Quadrature)' },
        { id: 'd', label: '`45°`' },
      ],
      correctId: 'a',
      explanation:
        'Each CE stage adds `180°`. Any **even** number of CE stages (`n = 2, 4, 6, …`) produces a `0°` (in-phase) midband output.',
    },
    {
      id: 't16-q5',
      tag: 'Conceptual',
      prompt:
        'In a 2-stage cascade, why does the overall bandwidth shrink at `fH1` when two identical stages are connected?',
      options: [
        { id: 'a', label: 'Because at `fH1`, each stage drops `−3 dB`, making the combined drop `−6 dB`—so the `−3 dB` point must move inward to where each stage is down only `−1.5 dB`.' },
        { id: 'b', label: 'Because coupling capacitor `CC2` doubles `Cµ`.' },
        { id: 'c', label: 'Because Stage 2 subtracts from Stage 1’s DC current.' },
        { id: 'd', label: 'Because dB gains multiply instead of add.' },
      ],
      correctId: 'a',
      explanation:
        'At the single-stage cutoff, `n` identical stages are already down by `−3n dB`. Reaching only `−3 dB` total requires moving inward inside the passband where each stage drops `−3/n dB`.',
    },
  ],
  '1.7': [
    {
      id: 't17-q1',
      tag: 'Exam Favorite',
      prompt:
        'Why does a Cascode amplifier (`CE Q1 + CB Q2`) achieve vastly higher upper cutoff frequency `fH` than a single CE stage with the exact same midband voltage gain?',
      options: [
        { id: 'a', label: '`Q2` lowers `Q1`’s voltage gain to `Av1 ≈ −1`, reducing input Miller capacitance from `Cµ(1 + |Av|)` down to `2·Cµ`.' },
        { id: 'b', label: '`Q2` physically cancels out `Cπ` inside `Q1`.' },
        { id: 'c', label: '`Q2` cuts overall voltage gain in half.' },
        { id: 'd', label: 'The Cascode uses a transformer at the collector.' },
      ],
      correctId: 'a',
      explanation:
        'Because `Q1` sees `re2 = 1/gm2` at its collector, `Av1 = −gm1·re2 ≈ −1`. By Miller’s theorem, `CM,in = Cµ1(1 − Av1) ≈ 2·Cµ1` instead of `Cµ1(1 + gm·R\'L)`.',
    },
    {
      id: 't17-q2',
      tag: 'Analytical',
      prompt:
        'A BJT has `Cµ = 2 pF` and midband gain `|Av| = 120 V/V`. Compare the input Miller capacitance `CM,in` in a Single CE stage versus a Cascode stage:',
      options: [
        { id: 'a', label: 'CE: `242 pF` vs. Cascode: `4 pF`' },
        { id: 'b', label: 'CE: `4 pF` vs. Cascode: `242 pF`' },
        { id: 'c', label: 'CE: `120 pF` vs. Cascode: `60 pF`' },
        { id: 'd', label: 'Both have `242 pF`.' },
      ],
      correctId: 'a',
      explanation:
        'For Single CE: `CM,in = Cµ(1 + |Av|) = 2 pF × 121 = 242 pF`. For Cascode (`Av1 ≈ −1`): `CM,in = 2 pF × (1 + 1) = 4 pF`—over `60×` smaller!',
    },
    {
      id: 't17-q3',
      tag: 'Conceptual',
      prompt:
        'If the base bypass capacitor `CB` on top transistor `Q2` becomes open-circuited during operation, what happens to the Cascode amplifier?',
      options: [
        { id: 'a', label: 'Bandwidth increases even further.' },
        { id: 'b', label: '`Q2`’s base is no longer at AC ground, degrading Common-Base shielding, increasing impedance at `Q1`’s collector, and bringing back Miller roll-off.' },
        { id: 'c', label: 'DC bias current drops to zero immediately.' },
        { id: 'd', label: 'Nothing changes at all.' },
      ],
      correctId: 'b',
      explanation:
        '`CB` is essential to hold `vb2 = 0 V` (AC ground) so `Q2` presents low `re2 = 1/gm2` to `Q1`. Without `CB`, `R1 ∥ R2` appears in `Q2`’s base path and breaks the low-impedance CB behavior.',
    },
    {
      id: 't17-q4',
      tag: 'Analytical',
      prompt:
        'What is the approximate **intrinsic output resistance** looking down into the collector of `Q2` (excluding `RC`) in a BJT Cascode stage?',
      options: [
        { id: 'a', label: '`re2 = 1/gm2`' },
        { id: 'b', label: '`ro2`' },
        { id: 'c', label: '`≈ β2 · ro2` (or `ro2(1 + gm2·(rπ2 ∥ ro1))`)' },
        { id: 'd', label: '`rπ1 ∥ rπ2`' },
      ],
      correctId: 'c',
      explanation:
        'Emitter degeneration of `Q2` by `Q1`’s output resistance `ro1` boosts `Q2`’s collector output resistance up to roughly `β2 · ro2`, making Cascode stages prized in high-gain IC amplifiers and current sources.',
    },
    {
      id: 't17-q5',
      tag: 'Conceptual',
      prompt:
        'What is the overall midband phase shift from `vi` to `vo` of a BJT Cascode (CE–CB) amplifier?',
      options: [
        { id: 'a', label: '`0°` (In-Phase)' },
        { id: 'b', label: '`180°` (Inverted — CE inverts `180°`, CB adds `0°`)' },
        { id: 'c', label: '`90°`' },
        { id: 'd', label: '`270°`' },
      ],
      correctId: 'b',
      explanation:
        'Stage 1 (`Q1`, CE) inverts the signal by `180°` (`Av1 ≈ −1`) while Stage 2 (`Q2`, CB) is non-inverting (`Av2 = +gm2·R\'L`), so the net Cascode output is `180°` inverted just like a single CE stage.',
    },
  ],
};

interface TopicQuizPanelProps {
  topicId: string;
  topicTitle: string;
  isTopicImplemented: boolean;
  onAskTutor: (prompt: string) => void;
}

export const TopicQuizPanel: React.FC<TopicQuizPanelProps> = ({
  topicId,
  topicTitle,
  isTopicImplemented,
  onAskTutor,
}) => {
  const questions = TOPIC_QUIZZES[topicId] ?? [];
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealAll, setRevealAll] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctId).length;

  if (!isTopicImplemented || questions.length === 0) {
    return (
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <div className="space-y-1">
          <div className="text-xs font-mono font-semibold text-indigo-600">
            TOPIC {topicId} · QUIZ
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {topicId} {topicTitle} — Quiz Queued
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            This topic’s interactive quiz will be added when we build Topic {topicId}. Say &ldquo;next topic&rdquo; when you are ready, or ask the AI Tutor for practice questions now.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onAskTutor(`Give me 5 exam-style multiple-choice quiz questions with solutions for Unit 1 Topic ${topicId}: ${topicTitle}.`)
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Generate Quiz With AI Tutor
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      {/* Quiz Header & Controls */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono font-semibold text-indigo-600 inline-flex items-center gap-1.5">
              <ClipboardCheck className="w-3.5 h-3.5" />
              TOPIC {topicId} · CLASSROOM &amp; EXAM QUIZ
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {topicId} {topicTitle} — Knowledge Check
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
              <span className="tabular-nums">{questions.length} Questions</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-semibold text-indigo-700">
                Score: {correctCount} / {questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{answeredCount} Answered</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setRevealAll((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              {revealAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {revealAll ? 'Hide Answer Key' : 'Reveal Answer Key'}
            </button>

            {(answeredCount > 0 || revealAll) && (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setRevealAll(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Quiz
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                onAskTutor(
                  `Create 3 more challenging exam questions with step-by-step explanations for Unit 1 Topic ${topicId}: ${topicTitle}.`
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              More Questions
            </button>
          </div>
        </div>
      </section>

      {/* Questions List */}
      <div className="space-y-4">
        {questions.map((q, idx) => {
          const chosen = answers[q.id];
          const isCorrect = chosen === q.correctId;
          const showSolution = Boolean(chosen) || revealAll;

          return (
            <section
              key={q.id}
              className="bg-white rounded-xl border border-slate-200 p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500">
                <span className="font-bold text-indigo-600">Question {idx + 1} of {questions.length}</span>
                <span>{q.tag}</span>
              </div>

              <div className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
                <RichMathText text={q.prompt} inline />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const selected = chosen === opt.id;
                  const showRight = showSolution && opt.id === q.correctId;
                  const showWrong = selected && opt.id !== q.correctId;

                  let btnStyle =
                    'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40';
                  if (showRight) {
                    btnStyle =
                      'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                  } else if (showWrong) {
                    btnStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                      }
                      className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors flex items-start gap-2 ${btnStyle}`}
                    >
                      <span className="font-mono font-bold uppercase text-[11px] mt-0.5 shrink-0">
                        {opt.id})
                      </span>
                      <span className="leading-snug">
                        <RichMathText text={opt.label} inline />
                      </span>
                    </button>
                  );
                })}
              </div>

              {showSolution && (
                <div
                  className={`rounded-lg px-4 py-3 text-xs sm:text-sm leading-relaxed flex items-start gap-2.5 ${
                    !chosen || isCorrect
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-950'
                      : 'bg-rose-50 border border-rose-200 text-rose-950'
                  }`}
                >
                  {!chosen || isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <strong>
                      {!chosen
                        ? `Answer (${q.correctId.toUpperCase()}): `
                        : isCorrect
                        ? 'Correct! '
                        : `Check again (Answer: ${q.correctId.toUpperCase()}): `}
                    </strong>
                    <RichMathText text={q.explanation} inline />
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
