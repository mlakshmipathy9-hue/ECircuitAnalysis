export interface Unit345DesignProblem {
  id: string;
  level: 'Standard Design' | 'Exam / Lab Design';
  title: string;
  scenario: string;
  specs: { label: string; value: string }[];
  deliverables: string[];
  hint: string;
  steps: {
    heading: string;
    formula: string;
    note: string;
  }[];
  finalDesign: string;
}

export const UNIT_345_DESIGN_PROBLEMS: Record<string, Unit345DesignProblem[]> = {
  '3.2': [
    {
      id: 'dp-32-1',
      level: 'Standard Design',
      title: 'Compute Loop Gain, Error Signal & Fractional Gain Error',
      scenario: 'A loaded basic amplifier has open-loop gain `A = 500 V/V` and feedback factor `β = 0.018`. It receives `xs = 100 mV`.',
      specs: [
        { label: 'Loaded Gain A', value: '500 V/V' },
        { label: 'Feedback Factor β', value: '0.018' },
        { label: 'Input xs', value: '100 mV' },
      ],
      deliverables: ['Loop gain `Aβ` and desensitivity `D = 1 + Aβ`.', 'Closed-loop gain `Af`, error signal `xi`, and ideal `1/β`.', 'Fractional error relative to `1/β`.'],
      hint: 'Compute `T = Aβ` first, then `D = 1 + T`, `Af = A/D`, and `Error = 1/D`.',
      steps: [
        { heading: '1. Loop Gain & Desensitivity', formula: 'Aβ = 500 × 0.018 = 9.0   ⇒   D = 1 + 9.0 = 10.0', note: 'Dimensionless return difference `D = 10`.' },
        { heading: '2. Closed-Loop Gain & Error Signal', formula: 'Af = 500 / 10 = 50.0 V/V   |   xi = 100 mV / 10 = 10.0 mV', note: 'Feedback returns `xf = 0.018 × 5.0 V = 90.0 mV`.' },
        { heading: '3. Accuracy vs. Ideal 1/β', formula: '1/β = 55.56 V/V   ⇒   Error = 1/D = 1/10 = 10%', note: 'To reach 1% error, increase `Aβ` from 9 to 99.' },
      ],
      finalDesign: '`Aβ = 9`, `D = 10`, `Af = 50.0 V/V`, `xi = 10.0 mV`, and tracking error vs. `1/β` is `10%`.',
    },
  ],
  '3.3': [
    {
      id: 'dp-33-1',
      level: 'Standard Design',
      title: 'Bandwidth Extension & Distortion Reduction Check',
      scenario: 'An open-loop amplifier has `A0 = 1000`, `fH = 15 kHz`, `fL = 120 Hz`, and `8%` THD. Negative feedback with `β = 0.024` is applied.',
      specs: [
        { label: 'Open-Loop A0', value: '1000 V/V' },
        { label: 'Open-Loop fL / fH', value: '120 Hz / 15 kHz' },
        { label: 'Open-Loop THD', value: '8%' },
      ],
      deliverables: ['Closed-loop gain `Af0`.', 'New cutoffs `fLf` and `fHf`.', 'Reduced harmonic distortion `THDf`.'],
      hint: 'Every metric scales cleanly by `D = 1 + A0β = 25`.',
      steps: [
        { heading: '1. Find Desensitivity Factor D', formula: 'D = 1 + A0β = 1 + (1000)(0.024) = 25', note: 'Midband gain falls by `25×`.' },
        { heading: '2. Compute New Gain & Cutoffs', formula: 'Af0 = 1000/25 = 40   |   fHf = 15 kHz × 25 = 375 kHz   |   fLf = 120 / 25 = 4.8 Hz', note: 'Verify GBW: `40 × 375 kHz = 15 MHz = 1000 × 15 kHz`.' },
        { heading: '3. New Harmonic Distortion', formula: 'THDf = 8% / 25 = 0.32%', note: 'Clean audio performance achieved from a nonlinear stage.' },
      ],
      finalDesign: '`Af0 = 40`, passband `4.8 Hz – 375 kHz`, and `THDf = 0.32%`.',
    },
  ],
  '3.4': [
    {
      id: 'dp-34-1',
      level: 'Standard Design',
      title: 'Predict Impedance Scaling Across All Four Topologies',
      scenario: 'A basic amplifier has `Ri = 2 kΩ`, `Ro = 4 kΩ`, and desensitivity `D = 1 + Aβ = 20`. Find `(Rif, Rof)` for all four topologies.',
      specs: [
        { label: 'Open-Loop Ri / Ro', value: '2 kΩ / 4 kΩ' },
        { label: 'Desensitivity D', value: '20' },
      ],
      deliverables: ['`Rif` and `Rof` for Series–Shunt, Series–Series, Shunt–Shunt, Shunt–Series.'],
      hint: 'Rule: Series multiplies by `D`; Shunt divides by `D`.',
      steps: [
        { heading: '1. Series Input / Shunt Input', formula: 'Series Rif = 2 kΩ × 20 = 40 kΩ   |   Shunt Rif = 2 kΩ / 20 = 100 Ω', note: 'First word controls `Rif`.' },
        { heading: '2. Shunt Output / Series Output', formula: 'Shunt Rof = 4 kΩ / 20 = 200 Ω   |   Series Rof = 4 kΩ × 20 = 80 kΩ', note: 'Second word controls `Rof`.' },
      ],
      finalDesign: 'Series–Shunt: `(40k, 200 Ω)`; Series–Series: `(40k, 80k)`; Shunt–Shunt: `(100 Ω, 200 Ω)`; Shunt–Series: `(100 Ω, 80k)`.',
    },
  ],
  '3.5': [
    {
      id: 'dp-35-1',
      level: 'Standard Design',
      title: 'Series–Shunt Non-Inverting Voltage Amplifier Design',
      scenario: 'An amplifier with `Av = 2000`, `Ri = 50 kΩ`, and `Ro = 2 kΩ` uses a resistive divider `R1 = 1 kΩ`, `R2 = 19 kΩ`.',
      specs: [
        { label: 'Open-Loop Av', value: '2000 V/V' },
        { label: 'Divider R1 / R2', value: '1 kΩ / 19 kΩ' },
        { label: 'Open-Loop Ri / Ro', value: '50 kΩ / 2 kΩ' },
      ],
      deliverables: ['Feedback factor `β` and closed-loop gain `Avf`.', 'Closed-loop `Rif` and `Rof`.'],
      hint: '`β = R1 / (R1 + R2) = 0.05`.',
      steps: [
        { heading: '1. Feedback Factor & Loop Gain', formula: 'β = 1k / (1k + 19k) = 0.05   ⇒   D = 1 + 2000(0.05) = 101', note: 'Strong loop gain (`Aβ = 100`).' },
        { heading: '2. Gain & Port Impedances', formula: 'Avf = 2000 / 101 = 19.80 V/V   |   Rif = 50 kΩ × 101 = 5.05 MΩ   |   Rof = 2 kΩ / 101 = 19.8 Ω', note: 'Near-ideal voltage amplifier!' },
      ],
      finalDesign: '`Avf = 19.8 V/V`, `Rif = 5.05 MΩ`, `Rof = 19.8 Ω`.',
    },
  ],
  '3.6': [
    {
      id: 'dp-36-1',
      level: 'Standard Design',
      title: 'Series–Series Degenerated CE Transconductance Stage',
      scenario: 'A BJT with `gm = 40 mA/V`, `β0 = 100` (`rπ = 2.5 kΩ`) uses an unbypassed emitter resistor `RE = 220 Ω` and `RC = 2.2 kΩ`.',
      specs: [
        { label: 'Transconductance gm', value: '40 mA/V' },
        { label: 'Unbypassed RE', value: '220 Ω' },
        { label: 'Collector RC', value: '2.2 kΩ' },
      ],
      deliverables: ['Closed-loop transconductance `Gmf`.', 'Voltage gain `Avf = −Gmf·RC` and base resistance `Rib`.'],
      hint: '`D = 1 + gm·RE` gives quick accuracy.',
      steps: [
        { heading: '1. Loop Gain & Gmf', formula: 'D = 1 + (0.04)(220) = 9.8   ⇒   Gmf ≈ 40 / 9.8 = 4.08 mA/V', note: 'Close to `1/RE = 4.55 mA/V`.' },
        { heading: '2. Voltage Gain & Input Resistance', formula: 'Avf = −4.08 mA/V × 2.2 kΩ = −8.98 V/V   |   Rib ≈ 2.5k + 101(220) = 24.7 kΩ', note: 'Input resistance jumps nearly `10×`!' },
      ],
      finalDesign: '`Gmf = 4.08 mA/V`, `Avf ≈ −9.0 V/V`, `Rib = 24.7 kΩ`.',
    },
  ],
  '3.7': [
    {
      id: 'dp-37-1',
      level: 'Standard Design',
      title: 'Shunt–Shunt Transimpedance Amplifier (Photodiode TIA)',
      scenario: 'A core amplifier has `Rm = −500 kΩ`, `Ri = 10 kΩ`, `Ro = 1 kΩ` and feedback resistor `RF = 10 kΩ` (`β = −1/10 kΩ`).',
      specs: [
        { label: 'Open-Loop Rm', value: '−500 kΩ' },
        { label: 'Feedback RF', value: '10 kΩ' },
        { label: 'Open-Loop Ri / Ro', value: '10 kΩ / 1 kΩ' },
      ],
      deliverables: ['Loop gain `Rmβ` and closed-loop `Rmf`.', 'Closed-loop `Rif` and `Rof`.'],
      hint: '`Rmβ = (−500k)(−1/10k) = +50`.',
      steps: [
        { heading: '1. Desensitivity Factor & Rmf', formula: 'D = 1 + 50 = 51   ⇒   Rmf = −500 kΩ / 51 = −9.80 kΩ', note: 'Approaches `−RF = −10 kΩ` within 2%.' },
        { heading: '2. Input & Output Impedances', formula: 'Rif = 10 kΩ / 51 = 196 Ω   |   Rof = 1 kΩ / 51 = 19.6 Ω', note: 'Both ports become very low impedance.' },
      ],
      finalDesign: '`Rmf = −9.80 kΩ`, `Rif = 196 Ω`, `Rof = 19.6 Ω`.',
    },
  ],
  '3.8': [
    {
      id: 'dp-38-1',
      level: 'Standard Design',
      title: 'Shunt–Series Current Amplifier Metrics',
      scenario: 'A two-stage current amplifier has `Ai = 500 A/A`, `Ri = 5 kΩ`, `Ro = 10 kΩ` with `RE2 = 100 Ω`, `RF = 900 Ω`.',
      specs: [
        { label: 'Open-Loop Ai', value: '500 A/A' },
        { label: 'Feedback RE2 / RF', value: '100 Ω / 900 Ω' },
      ],
      deliverables: ['Feedback ratio `β`, closed-loop gain `Aif`, `Rif`, and `Rof`.'],
      hint: '`β = RE2 / (RE2 + RF) = 0.10`.',
      steps: [
        { heading: '1. Feedback Factor & Current Gain', formula: 'β = 100 / 1000 = 0.10   ⇒   D = 1 + 500(0.10) = 51   ⇒   Aif = 500/51 = 9.80 A/A', note: 'Matches `1 + RF/RE2 = 10` closely.' },
        { heading: '2. Impedances', formula: 'Rif = 5 kΩ / 51 = 98 Ω   |   Rof = 10 kΩ × 51 = 510 kΩ', note: 'Ideal current amplifier behavior.' },
      ],
      finalDesign: '`Aif = 9.80 A/A`, `Rif = 98 Ω`, `Rof = 510 kΩ`.',
    },
  ],
  '3.9': [
    {
      id: 'dp-39-1',
      level: 'Standard Design',
      title: 'Verify Barkhausen Startup Condition',
      scenario: 'At `f = 10 kHz`, a feedback network produces `β = 0.04 ∠−180°`. An inverting amplifier has gain `A = −28`. Will it oscillate?',
      specs: [
        { label: 'Feedback β(10 kHz)', value: '0.04 ∠−180°' },
        { label: 'Amplifier Gain A', value: '−28 (28 ∠180°)' },
      ],
      deliverables: ['Magnitude `|Aβ|` and total phase `∠(Aβ)`.', 'Verdict: decays, sustains, or builds up?'],
      hint: 'Multiply magnitudes and add phase angles.',
      steps: [
        { heading: '1. Evaluate Loop Gain Product', formula: 'Aβ = (28 ∠180°)(0.04 ∠−180°) = 1.12 ∠0°', note: 'Phase equals `0°` and magnitude is `1.12 > 1`.' },
      ],
      finalDesign: 'Yes—`|Aβ| = 1.12 > 1` with `0°` net phase guarantees reliable startup at `10 kHz`; add amplitude limiting to settle at `1.00`.',
    },
  ],
  '3.10': [
    {
      id: 'dp-310-1',
      level: 'Standard Design',
      title: 'Design a 500 Hz Op-Amp RC Phase-Shift Oscillator',
      scenario: 'Select identical `C = 10 nF` capacitors for a 3-stage RC phase-shift oscillator operating at `500 Hz`.',
      specs: [
        { label: 'Target fo', value: '500 Hz' },
        { label: 'Capacitors C', value: '10 nF (×3)' },
      ],
      deliverables: ['Resistor value `R` for all three RC stages.', 'Minimum feedback resistor `Rf`.'],
      hint: '`R = 1 / (2π · fo · C · √6)`.',
      steps: [
        { heading: '1. Solve for R', formula: 'R = 1 / [2π(500)(10×10⁻⁹)(2.4495)] = 13.0 kΩ', note: 'Three matched `13 kΩ` resistors.' },
        { heading: '2. Size Feedback Resistor Rf', formula: 'Rf ≥ 29 × R = 29 × 13 kΩ = 377 kΩ', note: 'Choose `Rf = 390 kΩ` (or `430 kΩ`) for startup margin.' },
      ],
      finalDesign: 'Use `C = 10 nF`, `R = 13 kΩ`, and `Rf = 390 kΩ` (`|Av| = 30 ≥ 29`).',
    },
  ],
  '3.11': [
    {
      id: 'dp-311-1',
      level: 'Standard Design',
      title: 'Design a 2.5 kHz Wien-Bridge Oscillator',
      scenario: 'Design an op-amp Wien-Bridge oscillator at `fo = 2.5 kHz` using `C = 4.7 nF` and `R1 = 10 kΩ`.',
      specs: [
        { label: 'Target fo', value: '2.5 kHz' },
        { label: 'Bridge C / R1', value: '4.7 nF / 10 kΩ' },
      ],
      deliverables: ['Bridge resistor `R`.', 'Feedback resistor `Rf` for startup gain `3.2`.'],
      hint: '`R = 1 / (2π · fo · C)` and `Av = 1 + Rf/R1`.',
      steps: [
        { heading: '1. Find Bridge Resistor R', formula: 'R = 1 / [2π(2500)(4.7×10⁻⁹)] = 13.55 kΩ', note: 'Nearest E96 standard: `13.7 kΩ`.' },
        { heading: '2. Set Non-Inverting Gain', formula: '1 + Rf/10k = 3.2  ⇒  Rf = 22 kΩ', note: 'Slightly above `20 kΩ` guarantees clean startup.' },
      ],
      finalDesign: 'Use `R = 13.55 kΩ`, `C = 4.7 nF`, `R1 = 10 kΩ`, `Rf = 22 kΩ`.',
    },
  ],
  '3.12': [
    {
      id: 'dp-312-1',
      level: 'Standard Design',
      title: 'Hartley RF Oscillator Tank Calculation',
      scenario: 'A Hartley oscillator uses `L1 = 80 µH`, `L2 = 20 µH`, `M = 0`, and `C = 250 pF`.',
      specs: [
        { label: 'Inductors L1 / L2', value: '80 µH / 20 µH' },
        { label: 'Tank C', value: '250 pF' },
      ],
      deliverables: ['Total inductance `Leq` and oscillation frequency `fo`.', 'Minimum startup gain `|Av|`.'],
      hint: '`Leq = L1 + L2` (when `M = 0`).',
      steps: [
        { heading: '1. Compute Leq & fo', formula: 'Leq = 100 µH   ⇒   fo = 1 / [2π√(100×10⁻⁶ × 250×10⁻¹²)] = 1.007 MHz', note: 'Right inside the AM broadcast band.' },
        { heading: '2. Minimum Gain Ratio', formula: '|Av| ≥ L1 / L2 = 80 / 20 = 4.0', note: 'Choose `|Av| ≈ 5` for startup margin.' },
      ],
      finalDesign: '`fo = 1.01 MHz`, minimum gain `|Av| ≥ 4.0`.',
    },
  ],
  '3.13': [
    {
      id: 'dp-313-1',
      level: 'Standard Design',
      title: 'Design a 1 kHz Op-Amp Relaxation Oscillator',
      scenario: 'Using equal divider resistors `R1 = R2 = 10 kΩ` (`β = 0.5`) and `C = 10 nF`, find timing resistor `R` for `fo = 1 kHz`.',
      specs: [
        { label: 'Divider R1 = R2', value: '10 kΩ (β = 0.5)' },
        { label: 'Target fo', value: '1.0 kHz (T = 1 ms)' },
        { label: 'Timing C', value: '10 nF' },
      ],
      deliverables: ['Exact `ln[(1+β)/(1−β)]` multiplier.', 'Timing resistor `R`.'],
      hint: 'At `β = 0.5`, `T = 2RC·ln(3) ≈ 2.197·RC`.',
      steps: [
        { heading: '1. Compute Log Constant', formula: 'ln[(1+0.5)/(1−0.5)] = ln(3) = 1.0986   ⇒   T = 2.197 · R · C', note: 'Independent of `±Vsat`.' },
        { heading: '2. Solve for R', formula: 'R = 1 ms / (2.197 × 10 nF) = 45.5 kΩ', note: 'Nearest standard: `47 kΩ` (`fo = 968 Hz`).' },
      ],
      finalDesign: 'Select `R = 45.5 kΩ` (`47 kΩ` std.) with `C = 10 nF`, `R1 = R2 = 10 kΩ`.',
    },
  ],
  '3.14': [
    {
      id: 'dp-314-1',
      level: 'Standard Design',
      title: 'Compute Crystal Series & Parallel Resonant Gap',
      scenario: 'A quartz crystal has `fs = 10.000 MHz`, `Cs = 0.02 pF`, and `Cp = 4.0 pF`.',
      specs: [
        { label: 'Series fs', value: '10.000 MHz' },
        { label: 'Motional Cs / Holder Cp', value: '0.02 pF / 4.0 pF' },
      ],
      deliverables: ['Parallel resonant frequency `fp`.', 'Width of inductive band `fp − fs` in kHz.'],
      hint: '`fp = fs · √(1 + Cs/Cp)`.',
      steps: [
        { heading: '1. Ratio & Parallel Resonance', formula: 'Cs / Cp = 0.005   ⇒   fp = 10.000 × √(1.005) = 10.02497 MHz', note: 'Ultra-narrow inductive band!' },
        { heading: '2. Compute Inductive Band Δf', formula: 'Δf = 10.02497 − 10.000 = 24.97 kHz', note: 'Only `0.25%` above `fs`!' },
      ],
      finalDesign: '`fp = 10.025 MHz`; inductive oscillation window is `25 kHz` wide (`10.000 – 10.025 MHz`).',
    },
  ],
  '3.15': [
    {
      id: 'dp-315-1',
      level: 'Exam / Lab Design',
      title: 'Colpitts Oscillator Startup & Frequency Check',
      scenario: 'Given `L = 40 µH`, `C1 = 100 pF`, `C2 = 400 pF`, determine `fo` and minimum inverting amplifier gain.',
      specs: [
        { label: 'Inductor L', value: '40 µH' },
        { label: 'C1 / C2', value: '100 pF / 400 pF' },
      ],
      deliverables: ['Series equivalent `Ceq`.', 'Oscillation frequency `fo` and gain `|Av|`.'],
      hint: '`Ceq = C1·C2 / (C1 + C2)`.',
      steps: [
        { heading: '1. Compute Ceq', formula: 'Ceq = (100 × 400) / 500 = 80 pF', note: 'Series caps give smaller value than `100 pF`.' },
        { heading: '2. Frequency & Gain', formula: 'fo = 1 / [2π√(40µH × 80pF)] = 2.813 MHz   |   |Av| ≥ 400/100 = 4.0', note: 'Classic shortwave RF source.' },
      ],
      finalDesign: '`Ceq = 80 pF`, `fo = 2.81 MHz`, `|Av| ≥ 4.0`.',
    },
  ],

  '4.1': [
    {
      id: 'dp-41-1',
      level: 'Standard Design',
      title: 'Output Power & Heat Budget Across an 8 Ω Speaker',
      scenario: 'An amplifier delivers `Vm = 12 V` peak sinusoid into an `RL = 8 Ω` speaker while drawing `PDC = 15 W` from the power supply.',
      specs: [
        { label: 'Peak Load Voltage Vm', value: '12 V pk' },
        { label: 'Speaker RL', value: '8 Ω' },
        { label: 'Supply PDC', value: '15 W' },
      ],
      deliverables: ['AC load power `PAC`.', 'Efficiency `η` and transistor heat `PD`.'],
      hint: '`PAC = Vm² / (2·RL)`.',
      steps: [
        { heading: '1. AC Power Delivered', formula: 'PAC = 12² / (2 × 8) = 144 / 16 = 9.0 W', note: 'Equivalently `Vrms = 8.49 V`.' },
        { heading: '2. Efficiency & Heat', formula: 'η = (9 / 15) × 100% = 60.0%   |   PD = 15 − 9 = 6.0 W', note: 'Heatsink must reject `6 W` continuously.' },
      ],
      finalDesign: '`PAC = 9.0 W`, `η = 60%`, `PD = 6.0 W`.',
    },
  ],
  '4.2': [
    {
      id: 'dp-42-1',
      level: 'Standard Design',
      title: 'Transformer-Coupled Class A Efficiency & Turns Ratio',
      scenario: 'A Class A stage runs from `VCC = 18 V` at `ICQ = 150 mA` driving an `RL = 8 Ω` speaker with `Vm = 14 V` peak swing.',
      specs: [
        { label: 'Supply VCC / ICQ', value: '18 V / 150 mA' },
        { label: 'Load RL / Swing Vm', value: '8 Ω / 14 V pk' },
      ],
      deliverables: ['Optimal reflected resistance `R\'L` and turns ratio `a`.', '`PDC`, `PAC`, and efficiency `η`.'],
      hint: '`R\'L = VCC / ICQ` and `a = √(R\'L / RL)`.',
      steps: [
        { heading: '1. Transformer Ratio', formula: 'R\'L = 18 / 0.15 = 120 Ω   ⇒   a = √(120 / 8) = 3.87 : 1', note: 'Step-down transformer matches collector to speaker.' },
        { heading: '2. Power & Efficiency', formula: 'PDC = 18 × 0.15 = 2.70 W   |   PAC = 14² / (2 × 120) = 0.817 W   |   η = 30.2%', note: 'Max ideal is `50%` when `Vm = 18 V`.' },
      ],
      finalDesign: 'Use `a = 3.87:1`; delivers `PAC = 0.82 W` at `η = 30.2%`.',
    },
  ],
  '4.3': [
    {
      id: 'dp-43-1',
      level: 'Standard Design',
      title: 'Calculate D2 Using the Three-Point Method',
      scenario: 'A Class A amplifier biased at `IQ = 100 mA` exhibits `Imax = 170 mA` and `Imin = 42 mA` at full output.',
      specs: [
        { label: 'Imax / IQ / Imin', value: '170 / 100 / 42 mA' },
      ],
      deliverables: ['Fundamental `B1`, 2nd harmonic `B2`, and DC shift `B0`.', 'Second harmonic distortion `D2 (%)`.'],
      hint: '`D2 = [0.5(Imax + Imin) − IQ] / (Imax − Imin) × 100%`.',
      steps: [
        { heading: '1. Compute B1 and B2', formula: 'B1 = (170 − 42)/2 = 64 mA   |   B2 = B0 = (170 + 42 − 200)/4 = 3.0 mA', note: 'DC supply draw rises by `3 mA`.' },
        { heading: '2. Compute D2 (%)', formula: 'D2 = (3.0 / 64) × 100% = 4.69%', note: 'Check: `(106 − 100)/128 = 4.69%`.' },
      ],
      finalDesign: '`B1 = 64 mA`, `B2 = B0 = 3.0 mA`, `D2 = 4.69%`.',
    },
  ],
  '4.4': [
    {
      id: 'dp-44-1',
      level: 'Exam / Lab Design',
      title: 'Dual-Supply Class B Efficiency & Worst-Case Heat',
      scenario: 'A complementary Class B pair runs on `±20 V` driving an `RL = 8 Ω` speaker. Find `PAC(max)`, worst-case heat per transistor, and `η` at `Vm = 16 V`.',
      specs: [
        { label: 'Supplies ±VCC', value: '±20 V' },
        { label: 'Speaker RL', value: '8 Ω' },
      ],
      deliverables: ['Max AC output `PAC(max)`.', 'Worst-case dissipation per BJT `PD(each),max`.', 'Efficiency at `Vm = 16 V`.'],
      hint: '`PD(each),max = VCC² / (π²·RL)` occurs at `Vm = 2VCC/π`.',
      steps: [
        { heading: '1. Maximum Output Power', formula: 'PAC(max) = 20² / (2 × 8) = 25.0 W', note: 'At ideal `Vm = 20 V` (`η = 78.5%`).' },
        { heading: '2. Worst-Case Dissipation Per BJT', formula: 'PD(each),max = 400 / (9.87 × 8) = 5.07 W', note: 'Occurs at `Vm = 12.73 V` peak.' },
        { heading: '3. Efficiency at Vm = 16 V', formula: 'η = (π/4) × (16/20) = 62.8%', note: 'Linearly proportional to swing!' },
      ],
      finalDesign: '`PAC(max) = 25 W`, `PD(each),max = 5.07 W`, and `η = 62.8%` at `Vm = 16 V`.',
    },
  ],
  '4.5': [
    {
      id: 'dp-45-1',
      level: 'Standard Design',
      title: 'Design a VBE Multiplier for Class AB Bias',
      scenario: 'A Darlington Class AB output stage needs `VBB = 2.60 V` using a transistor with `VBE = 0.65 V` and `R2 = 1.0 kΩ`.',
      specs: [
        { label: 'Target VBB', value: '2.60 V' },
        { label: 'VBE / R2', value: '0.65 V / 1.0 kΩ' },
      ],
      deliverables: ['Required resistor `R1`.', 'Crossover dead-zone eliminated angle for `Vm = 2 V`.'],
      hint: '`VBB = VBE(1 + R1/R2)`.',
      steps: [
        { heading: '1. Solve for R1', formula: '1 + R1/1k = 2.60 / 0.65 = 4.0  ⇒  R1 = 3.0 kΩ', note: 'Use a `5 kΩ` trimpot to dial exact idle current `IQ`.' },
        { heading: '2. Class B Dead-Zone Check', formula: 'θdead = 2·arcsin(0.7/2.0) = 41.0° (eliminated by Class AB!)', note: 'Huge linearity improvement at low volume.' },
      ],
      finalDesign: 'Select `R1 = 3.0 kΩ`, `R2 = 1.0 kΩ`; eliminates the `41°` dead zone at `2 V` peak.',
    },
  ],
  '4.6': [
    {
      id: 'dp-46-1',
      level: 'Standard Design',
      title: 'Class C RF Tuned Tank Design',
      scenario: 'Design the collector LC tank for a `10 MHz` Class C stage with loaded `Qeff = 20` and `L = 1.5 µH`.',
      specs: [
        { label: 'Carrier fr', value: '10 MHz' },
        { label: 'Inductor L / Qeff', value: '1.5 µH / 20' },
      ],
      deliverables: ['Tank capacitance `C`.', 'Passband bandwidth `BW` and harmonic rejection check.'],
      hint: '`C = 1 / [(2πfr)² · L]`.',
      steps: [
        { heading: '1. Solve for C', formula: 'C = 1 / [(2π × 10⁷)² × 1.5×10⁻⁶] = 168.9 pF', note: 'Nearest trim range: `150 pF + 20 pF` trimmer.' },
        { heading: '2. Bandwidth Check', formula: 'BW = fr / Qeff = 10 MHz / 20 = 500 kHz', note: '2nd harmonic (`20 MHz`) is strongly attenuated.' },
      ],
      finalDesign: 'Use `C = 169 pF` with `L = 1.5 µH`; `BW = 500 kHz` centered at `10 MHz`.',
    },
  ],
  '4.7': [
    {
      id: 'dp-47-1',
      level: 'Standard Design',
      title: 'Size a Heatsink for a Power BJT',
      scenario: 'A power BJT dissipates `PD = 18 W` with `TJ(max) = 150 °C`, `TA = 40 °C`, `θJC = 1.5 °C/W`, and mica washer `θCS = 0.5 °C/W`.',
      specs: [
        { label: 'Power PD', value: '18 W' },
        { label: 'TJ(max) / TA', value: '150 °C / 40 °C' },
        { label: 'θJC / θCS', value: '1.5 / 0.5 °C/W' },
      ],
      deliverables: ['Maximum allowed heatsink thermal resistance `θSA`.', 'Case temperature `TC` at full load.'],
      hint: '`θSA ≤ (TJ − TA)/PD − θJC − θCS`.',
      steps: [
        { heading: '1. Total Thermal Budget', formula: 'θJA(max) = (150 − 40) / 18 = 6.11 °C/W', note: 'Subtract device + washer resistances.' },
        { heading: '2. Max Heatsink θSA & Case Temp', formula: 'θSA ≤ 6.11 − 1.5 − 0.5 = 4.11 °C/W   |   TC = 150 − 18(1.5) = 123 °C', note: 'Pick a `≤ 3.5 °C/W` heatsink for safety margin.' },
      ],
      finalDesign: 'Select heatsink with `θSA ≤ 3.5 °C/W` (max limit `4.11 °C/W`).',
    },
  ],
  '4.8': [
    {
      id: 'dp-48-1',
      level: 'Standard Design',
      title: 'Power MOSFET Conduction & Gate-Drive Loss',
      scenario: 'A power MOSFET with hot `RDS(on) = 40 mΩ` and `Qg = 45 nC` switches `ID(rms) = 10 A` at `fsw = 100 kHz` with `VGS = 10 V`.',
      specs: [
        { label: 'Hot RDS(on)', value: '40 mΩ' },
        { label: 'RMS Current ID', value: '10 A' },
        { label: 'Gate Charge / fsw', value: '45 nC / 100 kHz' },
      ],
      deliverables: ['Conduction loss `Pcond`.', 'Gate driver power `Pgate`.'],
      hint: '`Pcond = ID²·RDS(on)` and `Pgate = Qg·VGS·fsw`.',
      steps: [
        { heading: '1. Conduction Loss', formula: 'Pcond = 10² × 0.040 = 4.0 W', note: 'Much lower than a BJT’s `~10 W` at `VCE(sat)=1 V`!' },
        { heading: '2. Gate Drive Power', formula: 'Pgate = (45×10⁻⁹)(10)(10⁵) = 45 mW', note: 'Tiny power needed from gate driver IC.' },
      ],
      finalDesign: '`Pcond = 4.0 W`, `Pgate = 45 mW` (plus switching overlap loss).',
    },
  ],

  '5.1': [
    {
      id: 'dp-51-1',
      level: 'Standard Design',
      title: 'Resonant Frequency, Loaded Q & Tank Bandwidth',
      scenario: 'A parallel LC tank has `L = 100 µH`, `C = 1225 pF`, and total effective parallel resistance `Req = 12 kΩ`.',
      specs: [
        { label: 'Tank L / C', value: '100 µH / 1225 pF' },
        { label: 'Loaded Req', value: '12 kΩ' },
      ],
      deliverables: ['Resonant frequency `fr`.', 'Loaded `Qeff` and `−3 dB` bandwidth `BW`.'],
      hint: '`fr = 1 / (2π√LC)`, `Qeff = Req / (2πfr·L)`.',
      steps: [
        { heading: '1. Resonant Frequency', formula: 'fr = 1 / [2π√(100µH × 1225pF)] = 454.7 kHz', note: 'Standard AM IF center (`455 kHz`).' },
        { heading: '2. Loaded Q & Bandwidth', formula: 'XL = 2π(454.7k)(100µ) = 285.7 Ω   ⇒   Qeff = 12000/285.7 = 42.0   ⇒   BW = 454.7k / 42 = 10.8 kHz', note: 'Passes full AM broadcast audio sidebands cleanly.' },
      ],
      finalDesign: '`fr ≈ 455 kHz`, `Qeff = 42`, `BW = 10.8 kHz`.',
    },
  ],
  '5.2': [
    {
      id: 'dp-52-1',
      level: 'Standard Design',
      title: 'Single-Tuned Gain & Detuned Attenuation',
      scenario: 'A single-tuned stage with `gm = 20 mA/V`, `Req = 10 kΩ`, `fr = 1 MHz`, `Qeff = 50` operates `10 kHz` above resonance.',
      specs: [
        { label: 'gm / Req', value: '20 mA/V / 10 kΩ' },
        { label: 'fr / Qeff', value: '1 MHz / 50' },
      ],
      deliverables: ['Peak resonant gain `|Avr|`.', 'Gain magnitude at `f = 1.01 MHz` (`δ = +0.01`).'],
      hint: 'Use `|Av/Avr| = 1 / √[1 + (2·Qeff·δ)²]`.',
      steps: [
        { heading: '1. Peak Gain at Resonance', formula: '|Avr| = gm·Req = 0.020 × 10,000 = 200 V/V', note: '`BW = 1 MHz / 50 = 20 kHz` (so `±10 kHz` is the exact `-3 dB` edge!).' },
        { heading: '2. Gain at 1.01 MHz', formula: '2·Qeff·δ = 2(50)(0.01) = 1.0  ⇒  |Av| = 200 / √2 = 141.4 V/V', note: 'Exact `−3 dB` half-power point verified.' },
      ],
      finalDesign: 'Peak `|Avr| = 200`, gain at `1.01 MHz` is `141.4 V/V` (`−3 dB`).',
    },
  ],
  '5.3': [
    {
      id: 'dp-53-1',
      level: 'Standard Design',
      title: 'Double-Tuned Critical Coupling & Peak Separation',
      scenario: 'Two identical LC tanks tuned to `fr = 455 kHz` have `Q = 40`. Compare `k = kc` vs. `k = 0.04` (over-coupled).',
      specs: [
        { label: 'Center fr / Q', value: '455 kHz / 40' },
        { label: 'Over-coupled k', value: '0.04' },
      ],
      deliverables: ['Critical coupling `kc` and critically coupled bandwidth `BWcc`.', 'Peak separation `Δf` when `k = 0.04`.'],
      hint: '`kc = 1/Q` and `Δf = fr·√(k² − 1/Q²)`.',
      steps: [
        { heading: '1. Critical Coupling & BWcc', formula: 'kc = 1/40 = 0.025   |   BWcc = √2 × (455 kHz / 40) = 16.1 kHz', note: '`41%` wider than single-tuned (`11.4 kHz`).' },
        { heading: '2. Over-Coupled Peak Split', formula: 'Δf = 455 kHz × √(0.04² − 0.025²) = 455 × 0.0312 = 14.2 kHz', note: 'Peaks sit at `447.9 kHz` and `462.1 kHz`.' },
      ],
      finalDesign: '`kc = 0.025`, `BWcc = 16.1 kHz`; at `k = 0.04`, peaks split by `14.2 kHz`.',
    },
  ],
  '5.4': [
    {
      id: 'dp-54-1',
      level: 'Standard Design',
      title: 'Synchronous Shrinkage vs. Stagger Pair Design',
      scenario: 'Compare (a) two synchronous stages each with `BW1 = 100 kHz`, and (b) a stagger-tuned pair centered at `fo = 10.7 MHz` with overall `BW = 200 kHz`.',
      specs: [
        { label: 'Sync BW1 (n = 2)', value: '100 kHz' },
        { label: 'Stagger fo / BW', value: '10.7 MHz / 200 kHz' },
      ],
      deliverables: ['Synchronous 2-stage bandwidth `BW2`.', 'Stagger pair center frequencies `f1, f2` and stage `BW`.'],
      hint: 'Use `0.644` for `n=2` sync and `fo ± 0.354·BW` for stagger pair.',
      steps: [
        { heading: '1. Synchronous Shrinkage (n = 2)', formula: 'BW2 = 100 × √(√2 − 1) = 100 × 0.6436 = 64.4 kHz', note: 'Bandwidth shrinks by `35.6%`!' },
        { heading: '2. Stagger-Tuned Pair Frequencies', formula: 'f1,2 = 10.7 MHz ± 0.354(200 kHz) = 10.629 MHz & 10.771 MHz', note: 'Each stage width: `0.707 × 200 = 141.4 kHz`.' },
      ],
      finalDesign: 'Sync `BW2 = 64.4 kHz`; Stagger pair tuned to `10.63 MHz` & `10.77 MHz` (`141 kHz` each).',
    },
  ],
  '5.5': [
    {
      id: 'dp-55-1',
      level: 'Standard Design',
      title: 'Verify Bistable ON/OFF States',
      scenario: 'A symmetric BJT bistable uses `VCC = 12 V`, `VBB = 6 V`, `RC = 2.2 kΩ`, `R1 = 15 kΩ`, `R2 = 33 kΩ`, `hFE(min) = 30`.',
      specs: [
        { label: 'Supplies VCC / −VBB', value: '12 V / −6 V' },
        { label: 'RC / R1 / R2', value: '2.2k / 15k / 33k' },
      ],
      deliverables: ['Check `VBE(off) < 0 V` for cutoff.', 'Check `IB(on) > IC / hFE(min)` for saturation.'],
      hint: 'Use `VCE(sat) = 0.2 V` and `VBE(on) = 0.7 V`.',
      steps: [
        { heading: '1. OFF-State Check', formula: 'VBE(off) = 0.2(33/48) − 6(15/48) = 0.14 − 1.88 = −1.74 V < 0', note: 'Firmly cut off with huge noise margin.' },
        { heading: '2. ON-State Saturation Check', formula: 'IC ≈ (12−0.2)/2.2k + (12−0.7)/17.2k = 6.02 mA   |   IB = 11.3/17.2k − 6.7/33k = 0.454 mA', note: 'Required `IC/hFE = 6.02/30 = 0.20 mA < 0.454 mA`!' },
      ],
      finalDesign: 'Valid bistable: `VBE(off) = −1.74 V` (cutoff) and `IB = 0.45 mA > 0.20 mA` (deep saturation).',
    },
  ],
  '5.6': [
    {
      id: 'dp-56-1',
      level: 'Standard Design',
      title: 'Design a 5 ms Monostable One-Shot Pulse',
      scenario: 'Design a BJT monostable multivibrator with pulse width `Tp = 5 ms` using `VCC = 12 V`, `RC = 2.2 kΩ`, and `hFE = 50`.',
      specs: [
        { label: 'Target Tp', value: '5.0 ms' },
        { label: 'RC / hFE', value: '2.2 kΩ / 50' },
      ],
      deliverables: ['Choose valid timing resistor `R < hFE·RC`.', 'Solve for timing capacitor `C`.'],
      hint: '`Tp = 0.693 · R · C`.',
      steps: [
        { heading: '1. Select Safe Timing R', formula: 'R(max) = 50 × 2.2k = 110 kΩ   ⇒   Choose R = 47 kΩ', note: 'Gives solid saturation margin for `Q2`.' },
        { heading: '2. Solve for Capacitor C', formula: 'C = 5 ms / (0.693 × 47 kΩ) = 153.5 nF', note: 'Nearest standard: `150 nF` (`Tp = 4.89 ms`).' },
      ],
      finalDesign: 'Use `R = 47 kΩ` and `C = 150 nF` (`Tp ≈ 4.9 ms`).',
    },
  ],
  '5.7': [
    {
      id: 'dp-57-1',
      level: 'Standard Design',
      title: 'Design a 2 kHz Astable Clock (30% Duty Cycle)',
      scenario: 'Design an asymmetric BJT astable generator with `f = 2 kHz` (`T = 0.5 ms`), `30%` duty cycle, and `C1 = C2 = 22 nF`.',
      specs: [
        { label: 'Target f / T', value: '2 kHz / 0.50 ms' },
        { label: 'Duty Cycle / C', value: '30% / 22 nF' },
      ],
      deliverables: ['Half-periods `T1` and `T2`.', 'Timing resistors `R1` and `R2`.'],
      hint: '`T1 = 0.30 × T`, `T2 = 0.70 × T`, `R = T / (0.693 · C)`.',
      steps: [
        { heading: '1. Compute T1 & T2', formula: 'T1 = 0.15 ms   |   T2 = 0.35 ms', note: 'Check sum: `0.15 + 0.35 = 0.50 ms`.' },
        { heading: '2. Compute R1 & R2', formula: 'R1 = 0.15m / (0.693 × 22n) = 9.84 kΩ   |   R2 = 0.35m / (0.693 × 22n) = 22.96 kΩ', note: 'Standard values: `10 kΩ` and `22 kΩ`.' },
      ],
      finalDesign: 'Select `C1 = C2 = 22 nF`, `R1 = 10 kΩ`, `R2 = 22 kΩ`.',
    },
  ],
  '5.8': [
    {
      id: 'dp-58-1',
      level: 'Standard Design',
      title: 'Verify Hysteresis Window of a BJT Schmitt Trigger',
      scenario: 'A Schmitt trigger switches ON at `VUTP = 4.6 V` and switches back OFF at `VLTP = 3.1 V`. Determine hysteresis width `VH` and maximum tolerated peak noise.',
      specs: [
        { label: 'Upper Trip VUTP', value: '4.6 V' },
        { label: 'Lower Trip VLTP', value: '3.1 V' },
      ],
      deliverables: ['Hysteresis width `VH`.', 'Center midpoint threshold and max peak-to-peak noise rejected.'],
      hint: '`VH = VUTP − VLTP`.',
      steps: [
        { heading: '1. Hysteresis Width', formula: 'VH = 4.6 − 3.1 = 1.50 V', note: 'Center threshold sits at `3.85 V`.' },
        { heading: '2. Noise Immunity', formula: 'Vnoise(pp) < 1.50 V   (±0.75 V pk around midpoint)', note: 'Zero false chatter on slow noisy signals.' },
      ],
      finalDesign: 'Hysteresis width `VH = 1.50 V`; safely rejects noise up to `1.50 Vpp`.',
    },
  ],
};
