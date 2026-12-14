import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import { MathFormula, RichMathText } from './MathFormula';

interface DesignProblem {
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

const TOPIC_DESIGN_PROBLEMS: Record<string, DesignProblem[]> = {
  '1.1': [
    {
      id: 'dp-11-1',
      level: 'Standard Design',
      title: 'Design a 3-Stage Audio Preamplifier Gain Budget',
      scenario:
        'A microphone delivers `vs = 2 mV` (rms) with source resistance `Rsig = 600 Ω`. Design a 3-stage gain allocation that produces `vo = 2.0 V` (rms) across an `RL = 1 kΩ` load while keeping input loading loss under `10%`.',
      specs: [
        { label: 'Input Signal vs', value: '2 mV rms' },
        { label: 'Source Resistance Rsig', value: '600 Ω' },
        { label: 'Target Output vo', value: '2.0 V rms across 1 kΩ' },
        { label: 'Max Input Loading Loss', value: '< 10% (vi ≥ 0.9·vs)' },
      ],
      deliverables: [
        'Required overall linear voltage gain `|Av(total)|` and gain in dB.',
        'Minimum input resistance `Ri1` of Stage 1 and maximum output resistance `Ro3` of Stage 3.',
        'Practical per-stage gain split (`Av1`, `Av2`, `Av3`).',
      ],
      hint: 'Convert total target gain `vo / vs` into dB first, then check the input voltage divider `Ri1 / (Rsig + Ri1) ≥ 0.9`.',
      steps: [
        {
          heading: '1. Find Required Overall Gain',
          formula: 'Av(total) = vo / vs = 2.0 V / 2 mV = 1000 V/V   ⇒   Av(dB) = 20·log10(1000) = 60 dB',
          note: 'A single CE stage rarely achieves stable `1000 V/V` cleanly, so a 3-stage split is ideal.',
        },
        {
          heading: '2. Size Input & Output Impedances',
          formula: 'Ri1 ≥ 9 · Rsig = 5.4 kΩ (choose Ri1 ≥ 10 kΩ)   |   Ro3 ≤ 0.1 · RL = 100 Ω',
          note: 'Choosing `Ri1 ≥ 10 kΩ` preserves `94%` of `vs`, and `Ro3 ≤ 100 Ω` preserves `> 90%` across `RL = 1 kΩ`.',
        },
        {
          heading: '3. Allocate Per-Stage Gains',
          formula: 'Stage 1 (CE): +30 dB (31.6)  ·  Stage 2 (CE): +30 dB (31.6)  ·  Stage 3 (CC Buffer): 0 dB (1.0)',
          note: 'Two moderate CE stages supply `60 dB` total, while a Common-Collector buffer drives the `1 kΩ` load cleanly.',
        },
      ],
      finalDesign:
        '3-stage chain: CE (`30 dB`, `Ri1 ≥ 10 kΩ`) → CE (`30 dB`) → CC Buffer (`0 dB`, `Ro3 ≤ 100 Ω`), delivering `60 dB` (`1000 V/V`) with minimal loading.',
    },
    {
      id: 'dp-11-2',
      level: 'Exam / Lab Design',
      title: 'Minimize Loading Loss in a 2-Block Sensor Interface',
      scenario:
        'A piezoelectric sensor (`Rsig = 50 kΩ`) feeds an amplifier (`Ri = 200 kΩ`, open-circuit gain `Avo = 50 V/V`, `Ro = 500 Ω`) driving a `RL = 2 kΩ` recorder.',
      specs: [
        { label: 'Sensor Rsig', value: '50 kΩ' },
        { label: 'Amplifier Ri / Ro', value: '200 kΩ / 500 Ω' },
        { label: 'Open-Circuit Gain Avo', value: '50 V/V' },
        { label: 'Load Resistance RL', value: '2 kΩ' },
      ],
      deliverables: [
        'Actual overall loaded gain `Avs = vo / vs` (linear and dB).',
        'Total loading loss in dB caused by finite `Ri` and nonzero `Ro`.',
        'Design modification to recover at least `95%` of `Avo`.',
      ],
      hint: 'Multiply the input divider factor, `Avo`, and the output divider factor: `Avs = [Ri/(Rsig+Ri)] · Avo · [RL/(Ro+RL)]`.',
      steps: [
        {
          heading: '1. Compute Input & Output Attenuation Factors',
          formula: 'ηin = 200 / (50 + 200) = 0.80   |   ηout = 2000 / (500 + 2000) = 0.80',
          note: 'Each port loses `20%` of the signal due to impedance mismatch.',
        },
        {
          heading: '2. Calculate Loaded Overall Gain & Loss',
          formula: 'Avs = 0.80 × 50 × 0.80 = 32 V/V (30.1 dB)   vs.   Avo = 50 V/V (34.0 dB)',
          note: 'Total loading penalty is `−3.9 dB` (`36%` of open-circuit voltage gain lost!).',
        },
        {
          heading: '3. Redesign Port Impedances',
          formula: 'Target Ri ≥ 1 MΩ (ηin = 0.952)   &   Ro ≤ 50 Ω via Emitter Follower (ηout = 0.976)',
          note: 'Upgrading input to a JFET/MOSFET or bootstrapped stage and adding a CC output buffer recovers `93%+` of `Avo`.',
        },
      ],
      finalDesign:
        'Loaded gain is `32 V/V` (`−3.9 dB` loss). Raising `Ri ≥ 1 MΩ` and lowering `Ro ≤ 50 Ω` restores loaded gain to `46.5 V/V`.',
    },
  ],
  '1.2': [
    {
      id: 'dp-12-1',
      level: 'Standard Design',
      title: 'Select Amplifier Architecture for a 3-Stage Public Address System',
      scenario:
        'Design the stage-by-stage classification (Configuration, Operating Class, and Coupling Method) for a battery-powered PA system taking a `5 mV` microphone signal to drive an `8 Ω` speaker at `10 W` (`20 Hz – 20 kHz`).',
      specs: [
        { label: 'Frequency Band', value: 'AF (20 Hz – 20 kHz)' },
        { label: 'Input Signal', value: '5 mV (Small-Signal)' },
        { label: 'Speaker Load', value: '8 Ω, 10 W (Large-Signal)' },
        { label: 'Power Source', value: 'Battery (High efficiency required)' },
      ],
      deliverables: [
        'Choose Configuration, Class, and Coupling for Stage 1 (Pre-Amp), Stage 2 (Driver), and Stage 3 (Power Output).',
        'Justify why Class A is unsuitable for Stage 3 and why Class C is unsuitable for audio.',
      ],
      hint: 'Separate small-signal linearity requirements (front stages) from high-efficiency power delivery (output stage).',
      steps: [
        {
          heading: '1. Stage 1 (Low-Noise Voltage Pre-Amp)',
          formula: 'Small-Signal · Class A · Common-Emitter (CE) · RC Coupled',
          note: 'Class A guarantees `360°` linear amplification for tiny `5 mV` signals where power draw is negligible.',
        },
        {
          heading: '2. Stage 2 (Voltage / Driver Stage)',
          formula: 'Medium-Signal · Class A · CE (or CE + CC Buffer) · Direct / RC Coupled',
          note: 'Boosts voltage swing to `±12.6 V` peak (`√(2·10·8)`) needed to drive the `8 Ω` speaker.',
        },
        {
          heading: '3. Stage 3 (Power Output Stage)',
          formula: 'Large-Signal · Class AB Complementary Push-Pull (CC) or Class D (PWM)',
          note: 'Class A (`ηmax = 25%`) would waste `> 30 W` as heat; Class C (`< 180°`) destroys audio fidelity; Class AB (`~70%`) or Class D (`> 90%`) preserves battery life.',
        },
      ],
      finalDesign:
        'Stage 1: Class A CE (RC) → Stage 2: Class A Driver → Stage 3: Class AB Push-Pull CC (or Class D PWM) directly driving the `8 Ω` speaker.',
    },
    {
      id: 'dp-12-2',
      level: 'Exam / Lab Design',
      title: 'Thermal & Efficiency Comparison: Class A vs. Class B Output Stage',
      scenario:
        'An audio output stage must deliver `PAC = 5 W` continuous sine-wave power to a load. Compare the minimum DC power supply requirement (`PDC`) and heat dissipated (`PD`) for Series-Fed Class A (`ηmax = 25%`) versus Ideal Class B (`ηmax = 78.5%`).',
      specs: [
        { label: 'Required AC Load Power PAC', value: '5.0 W' },
        { label: 'Series-Fed Class A ηmax', value: '25%' },
        { label: 'Ideal Class B ηmax', value: '78.5% (π/4)' },
      ],
      deliverables: [
        'DC input power `PDC` needed in each class.',
        'Heat dissipated (`PD = PDC − PAC`) in each class.',
        'Cooling / heatsink recommendation.',
      ],
      hint: 'Use `PDC = PAC / η` and `PD = PDC − PAC`.',
      steps: [
        {
          heading: '1. Series-Fed Class A Power Budget',
          formula: 'PDC(A) = 5 W / 0.25 = 20.0 W   ⇒   PD(A) = 20.0 − 5.0 = 15.0 W heat',
          note: 'Three times more power is wasted as heat than delivered to the speaker!',
        },
        {
          heading: '2. Ideal Class B Power Budget',
          formula: 'PDC(B) = 5 W / 0.785 = 6.37 W   ⇒   PD(B) = 6.37 − 5.0 = 1.37 W heat',
          note: 'Class B reduces supply draw by `> 3×` and cuts heat dissipation by `> 10×`.',
        },
        {
          heading: '3. Practical Bias Upgrade',
          formula: 'Bias slightly ON (VBIAS ≈ 1.4 V) → Class AB Complementary Symmetry',
          note: 'Adding two bias diodes removes Class B crossover distortion while keeping efficiency near `70%`.',
        },
      ],
      finalDesign:
        'Class A requires `20 W` DC (`15 W` heat); Class B/AB requires `~6.4 W` DC (`~1.4 W` heat)—choose Class AB for compact heatsinks.',
    },
  ],
  '1.3': [
    {
      id: 'dp-13-1',
      level: 'Standard Design',
      title: 'Center the Q-Point for Maximum Unclipped Output Swing',
      scenario:
        'A CE stage operates from `VCC = 12 V` with `RC = 2.2 kΩ`, `RE = 1 kΩ` (bypassed by `CE`), and `RL = 2.2 kΩ`. Design the optimal quiescent current `ICQ` so the AC output clips symmetrically on both positive and negative peaks.',
      specs: [
        { label: 'Supply Voltage VCC', value: '12 V' },
        { label: 'DC Load Resistance RDC', value: 'RC + RE = 3.2 kΩ' },
        { label: 'AC Load Resistance RAC', value: 'RC ∥ RL = 1.1 kΩ' },
        { label: 'Saturation Voltage VCE(sat)', value: '≈ 0.2 V' },
      ],
      deliverables: [
        'Optimal quiescent collector current `ICQ` and collector-emitter voltage `VCEQ`.',
        'Maximum unclipped peak AC output voltage `Vm(max)`.',
      ],
      hint: 'For symmetric AC swing on an AC load line of slope `−1/RAC`, set `VCEQ − VCE(sat) = ICQ · RAC` together with `VCEQ = VCC − ICQ · RDC`.',
      steps: [
        {
          heading: '1. Write the Symmetric Swing Equation',
          formula: 'ICQ · RAC = VCEQ − VCE(sat) = VCC − ICQ · RDC − VCE(sat)',
          note: 'Positive peak swing (`ICQ · RAC`) equals negative peak swing (`VCEQ − VCE(sat)`).',
        },
        {
          heading: '2. Solve for Optimal ICQ',
          formula: 'ICQ = (VCC − VCE(sat)) / (RDC + RAC) = 11.8 V / (3.2 + 1.1) kΩ = 2.74 mA',
          note: 'Notice that optimal `ICQ` is higher than the DC midpoint (`1.88 mA`) because `RAC < RDC`!',
        },
        {
          heading: '3. Verify VCEQ & Maximum Unclipped Swing',
          formula: 'VCEQ = 12 − (2.74 mA)(3.2 kΩ) = 3.23 V   ⇒   Vm(max) = ICQ · RAC = 3.01 V peak',
          note: 'Both positive (`+3.01 V`) and negative (`3.23 − 0.2 = 3.03 V`) peaks reach clipping simultaneously.',
        },
      ],
      finalDesign:
        'Bias at `ICQ = 2.74 mA`, `VCEQ = 3.23 V` to achieve maximum distortion-free swing of `6.0 Vpp` (`±3.0 V`).',
    },
    {
      id: 'dp-13-2',
      level: 'Exam / Lab Design',
      title: 'Harmonic Distortion Audit & Passband Flatness Check',
      scenario:
        'A lab amplifier under full-output test produces `V1 = 8.0 V`, `V2 = 0.24 V`, `V3 = 0.16 V`, and `V4 = 0.08 V`. Verify whether it meets an audio specification requiring `THD < 4.0%`, and identify how to reduce `D2`.',
      specs: [
        { label: 'Fundamental V1', value: '8.0 V rms' },
        { label: 'Harmonics V2, V3, V4', value: '0.24 V, 0.16 V, 0.08 V' },
        { label: 'Target Spec', value: 'THD < 4.0%' },
      ],
      deliverables: [
        'Individual harmonic distortion percentages `D2`, `D3`, `D4`.',
        'Total Harmonic Distortion (`THD`) and Pass/Fail verdict.',
        'Two circuit techniques to lower `THD` below `1%`.',
      ],
      hint: 'Compute `Dn = Vn / V1` for each harmonic, then combine with `THD = √(D2² + D3² + D4²)`.',
      steps: [
        {
          heading: '1. Compute Individual Harmonic Ratios',
          formula: 'D2 = 0.24/8.0 = 3.0%   |   D3 = 0.16/8.0 = 2.0%   |   D4 = 0.08/8.0 = 1.0%',
          note: 'Second harmonic (`D2 = 3.0%`) dominates, indicating mild Q-point asymmetry.',
        },
        {
          heading: '2. Calculate Total Harmonic Distortion',
          formula: 'THD = √(3.0² + 2.0² + 1.0²) = √14 = 3.74%  (< 4.0% PASS)',
          note: 'Meets the `4.0%` specification, though with only `0.26%` safety margin.',
        },
        {
          heading: '3. Design Improvements for < 1% THD',
          formula: 'Use Negative Feedback (THDf = THD / (1 + Aβ))  &  Balanced Push-Pull (cancels D2, D4)',
          note: 'Adding `12 dB` (`1 + Aβ = 4`) of negative feedback drops `THD` from `3.74%` down to `0.94%`.',
        },
      ],
      finalDesign:
        '`THD = 3.74%` (Pass). Apply balanced push-pull topology or `≥ 12 dB` negative feedback to push `THD` below `1%`.',
    },
  ],
  '1.4': [
    {
      id: 'dp-14-1',
      level: 'Standard Design',
      title: 'Design an Impedance-Matching Audio Output Transformer',
      scenario:
        'A Class A transformer-coupled BJT output stage operates at `VCEQ = 12 V`, `ICQ = 60 mA` and must drive an `RL = 4 Ω` loudspeaker for maximum undistorted AC power transfer.',
      specs: [
        { label: 'Q-Point (VCEQ, ICQ)', value: '12 V, 60 mA' },
        { label: 'Loudspeaker Load RL', value: '4 Ω' },
        { label: 'Target Reflected Load R\'L', value: 'VCEQ / ICQ = 200 Ω' },
      ],
      deliverables: [
        'Required transformer turns ratio `a = N1 / N2`.',
        'Maximum theoretical AC output power `PAC(max)` and peak speaker current.',
      ],
      hint: 'Set `R\'L = (N1/N2)² · RL = VCEQ / ICQ` so the AC load line spans from `0` to `2·VCEQ` cleanly.',
      steps: [
        {
          heading: '1. Determine Optimal Reflected Primary Resistance',
          formula: "R'L = VCEQ / ICQ = 12 V / 60 mA = 200 Ω",
          note: 'Matching `R\'L = VCEQ / ICQ` allows full peak-to-peak collector swing (`±12 V`) around `VCEQ`.',
        },
        {
          heading: '2. Compute Transformer Turns Ratio',
          formula: "N1 / N2 = √(R'L / RL) = √(200 / 4) = √50 ≈ 7.07 : 1",
          note: 'A standard `7 : 1` step-down audio transformer matches `4 Ω` to `196 Ω`.',
        },
        {
          heading: '3. Verify Max AC Power & Speaker Current',
          formula: 'PAC(max) = ½ · VCEQ · ICQ = 0.5 × 12 × 0.06 = 0.36 W   |   IL(pk) = √(2·PAC/RL) = 0.42 A',
          note: 'Transformer coupling doubles Class A efficiency from `25%` up to `50%` (`PDC = 0.72 W`).',
        },
      ],
      finalDesign:
        'Use a `7.07 : 1` (`≈ 7 : 1`) step-down audio transformer; delivers `0.36 W` max AC power into `4 Ω` at `50%` theoretical efficiency.',
    },
    {
      id: 'dp-14-2',
      level: 'Exam / Lab Design',
      title: 'Coupling Selection Matrix for 3 Distinct Engineering Briefs',
      scenario:
        'Select and justify the optimal coupling scheme (RC, Transformer, Direct, or LC Tuned) for three real-world subsystems.',
      specs: [
        { label: 'Brief A', value: 'Biomedical ECG Pre-Amp (`0.05 Hz – 150 Hz`, IC)' },
        { label: 'Brief B', value: 'AM Radio `455 kHz` IF Strip (`±5 kHz` passband)' },
        { label: 'Brief C', value: '2-Stage Discrete Audio Pre-Amp (`20 Hz – 20 kHz`)' },
      ],
      deliverables: [
        'Best coupling scheme for Briefs A, B, and C.',
        'One key limitation to guard against in each design.',
      ],
      hint: 'Match frequency floor (`0 Hz` vs `20 Hz` vs `455 kHz`) and IC vs. discrete constraints.',
      steps: [
        {
          heading: '1. Brief A — ECG Pre-Amp (0.05 Hz, On-Chip IC)',
          formula: 'Choice: Direct Coupling (Differential Pair) — passes down to 0 Hz with zero bulky caps',
          note: 'Guard against DC offset/thermal drift by using a matched differential input stage.',
        },
        {
          heading: '2. Brief B — 455 kHz AM IF Strip (Narrowband)',
          formula: 'Choice: LC Double-Tuned Transformer Coupling — sharp selectivity at fr = 455 kHz',
          note: 'Guard against over-coupling (double-humped passband) by designing near critical coupling `kc = 1/Q`.',
        },
        {
          heading: '3. Brief C — Discrete 20 Hz–20 kHz Audio Pre-Amp',
          formula: 'Choice: RC Coupling — flat audio passband, low cost, independent DC Q-points',
          note: 'Guard against inter-stage loading (`Ri2 ≫ RC1`) and size `CC1, CC2, CE` for `fL ≤ 20 Hz`.',
        },
      ],
      finalDesign:
        'A: Direct Coupling (IC Differential) · B: LC Tuned Transformer (`455 kHz`) · C: RC Coupling (`20 Hz–20 kHz`).',
    },
  ],
  '1.5': [
    {
      id: 'dp-15-1',
      level: 'Standard Design',
      title: 'Design a Single-Stage RC-Coupled CE BJT Amplifier',
      scenario:
        'Design a voltage-divider biased RC-coupled CE amplifier using a Silicon NPN BJT (`β = 150`, `VBE = 0.7 V`) from `VCC = 12 V` to deliver midband gain `|Av| ≥ 80 V/V` into `RL = 10 kΩ` at `ICQ = 1.0 mA`.',
      specs: [
        { label: 'Supply VCC', value: '12 V' },
        { label: 'Bias Current ICQ', value: '1.0 mA (gm ≈ 40 mA/V)' },
        { label: 'BJT Parameters', value: 'β = 150, VBE = 0.7 V' },
        { label: 'Target Gain & Load', value: '|Av| ≥ 80 V/V into RL = 10 kΩ' },
      ],
      deliverables: [
        'Collector resistor `RC` and emitter resistor `RE`.',
        'Voltage-divider bias resistors `R1` and `R2` (stiff divider: `Idiv ≈ 10·IBQ`).',
        'Verify midband `Av` and `Ri`.',
      ],
      hint: 'Set `VE ≈ 1.5–2.0 V` for DC stability, pick `RC` to satisfy `gm·(RC∥RL) ≥ 80`, then size `R1, R2` for `VB = VE + 0.7 V`.',
      steps: [
        {
          heading: '1. Choose RE for DC Thermal Stability',
          formula: 'Let VE = 1.5 V  ⇒  RE = VE / IEQ ≈ 1.5 V / 1.0 mA = 1.5 kΩ',
          note: 'Allocating `~12%` of `VCC` across `RE` stabilizes `ICQ` against `β` and temperature variations.',
        },
        {
          heading: '2. Size RC to Meet Gain Spec (|Av| ≥ 80)',
          formula: "R'L = |Av| / gm = 80 / 40 mA/V = 2.0 kΩ  ⇒  RC ∥ 10 kΩ ≥ 2.0 kΩ  ⇒  choose RC = 3.3 kΩ",
          note: 'With standard `RC = 3.3 kΩ`, `R\'L = 3.3 ∥ 10 = 2.48 kΩ`, giving `Av = −40 × 2.48 = −99.2 V/V` and `VCEQ = 12 − 1(3.3 + 1.5) = 7.2 V`.',
        },
        {
          heading: '3. Design Stiff Bias Divider (R1, R2)',
          formula: 'VB = VE + 0.7 = 2.2 V  |  Idiv ≈ 0.1 mA  ⇒  R2 = 2.2 V / 0.1 mA = 22 kΩ,  R1 = (12 − 2.2) / 0.107 mA ≈ 91 kΩ',
          note: 'Verify input resistance: `rπ = β/gm = 3.75 kΩ`, so `Ri = 91 kΩ ∥ 22 kΩ ∥ 3.75 kΩ ≈ 3.1 kΩ`.',
        },
      ],
      finalDesign:
        '`RC = 3.3 kΩ`, `RE = 1.5 kΩ`, `R1 = 91 kΩ`, `R2 = 22 kΩ` (with `CE` bypassing `RE`) → `ICQ = 1.0 mA`, `VCEQ = 7.2 V`, `Av = −99 V/V`, `Ri = 3.1 kΩ`.',
    },
    {
      id: 'dp-15-2',
      level: 'Exam / Lab Design',
      title: 'Size CC1, CC2, and CE for a Target Lower Cutoff fL ≤ 50 Hz',
      scenario:
        'Using the CE amplifier from Design Problem 1 (`Ri = 3.1 kΩ`, `Rsig = 1 kΩ`, `RC = 3.3 kΩ`, `RL = 10 kΩ`, `gm = 40 mA/V`, `RE = 1.5 kΩ`), choose standard capacitor values for `CC1`, `CC2`, and `CE` so `fL ≤ 50 Hz`.',
      specs: [
        { label: 'Input Path (Rsig + Ri)', value: '1.0 kΩ + 3.1 kΩ = 4.1 kΩ' },
        { label: 'Output Path (RC + RL)', value: '3.3 kΩ + 10 kΩ = 13.3 kΩ' },
        { label: 'Emitter Seen Res. Re,eq', value: '≈ re + (Rsig∥RB)/β ≈ 31 Ω' },
        { label: 'Target Lower Cutoff fL', value: '≤ 50 Hz' },
      ],
      deliverables: [
        'Dominant pole allocation (`80%` to `CE`, `10%` each to `CC1` and `CC2`).',
        'Standard electrolytic/film values for `CC1`, `CC2`, and `CE`.',
      ],
      hint: 'Using Short-Circuit Time Constants (`fL ≈ fLi + fLo + fLE`), assign `fLE = 40 Hz` and `fLi = fLo = 5 Hz` so `CE` stays compact.',
      steps: [
        {
          heading: '1. Size Emitter Bypass CE (Dominant Pole: 40 Hz)',
          formula: 'CE = 1 / (2π · Re,eq · fLE) = 1 / (2π · 31 Ω · 40 Hz) = 128 µF  ⇒  use 150 µF (or 220 µF)',
          note: '`CE` sees only `~31 Ω`, so assigning `80%` of the `fL` budget to `CE` avoids an oversized capacitor.',
        },
        {
          heading: '2. Size Input Coupling CC1 (5 Hz Pole)',
          formula: 'CC1 = 1 / (2π · (Rsig + Ri) · 5 Hz) = 1 / (2π · 4.1 kΩ · 5) = 7.8 µF  ⇒  use 10 µF',
          note: 'With `10 µF`, actual input pole drops to `3.9 Hz`.',
        },
        {
          heading: '3. Size Output Coupling CC2 (5 Hz Pole)',
          formula: 'CC2 = 1 / (2π · (RC + RL) · 5 Hz) = 1 / (2π · 13.3 kΩ · 5) = 2.4 µF  ⇒  use 3.3 µF (or 4.7 µF)',
          note: 'Total SCTC cutoff: `fL ≈ 34.2 + 3.9 + 3.6 = 41.7 Hz ≤ 50 Hz` (Pass!).',
        },
      ],
      finalDesign:
        'Select `CC1 = 10 µF`, `CC2 = 3.3 µF`, and `CE = 150 µF` (or `220 µF`) to guarantee `fL ≈ 42 Hz < 50 Hz`.',
    },
  ],
  '1.6': [
    {
      id: 'dp-16-1',
      level: 'Standard Design',
      title: '2-Stage Cascaded RC-Coupled CE Gain & Loading Design',
      scenario:
        'Two identical CE stages (`gm1 = gm2 = 40 mA/V`, `rπ1 = rπ2 = 2.5 kΩ`, `R1 = 68 kΩ`, `R2 = 15 kΩ`, `RC1 = RC2 = 4.7 kΩ`) are RC-coupled to drive `RL = 4.7 kΩ`. Compute the loaded gain of each stage, loading loss, and total gain.',
      specs: [
        { label: 'Transconductance gm1 = gm2', value: '40 mA/V' },
        { label: 'Bias & Device Res.', value: 'R1 = 68 kΩ, R2 = 15 kΩ, rπ = 2.5 kΩ' },
        { label: 'Collectors & Load', value: 'RC1 = RC2 = RL = 4.7 kΩ' },
      ],
      deliverables: [
        'Stage 2 input resistance `Ri2` and effective Stage 1 load `R\'L1`.',
        'Unloaded vs. loaded Stage 1 gain (`Av1(open)` vs. `Av1(loaded)`) and dB loading loss.',
        'Stage 2 gain `Av2` and overall 2-stage gain `Av(total)` (linear, dB, and phase).',
      ],
      hint: 'Always calculate `Ri2 = R21 ∥ R22 ∥ rπ2` first before finding `R\'L1 = RC1 ∥ Ri2`.',
      steps: [
        {
          heading: '1. Find Stage 2 Input Resistance Ri2 & Stage 1 Load',
          formula: "Ri2 = 68 kΩ ∥ 15 kΩ ∥ 2.5 kΩ = 2.08 kΩ   ⇒   R'L1 = 4.7 kΩ ∥ 2.08 kΩ = 1.44 kΩ",
          note: 'Notice how `Ri2 = 2.08 kΩ` pulls `RC1` down from `4.7 kΩ` to `1.44 kΩ`!',
        },
        {
          heading: '2. Compare Unloaded vs. Loaded Stage 1 Gain',
          formula: 'Av1(open) = −40 × 4.7 = −188 V/V   |   Av1(loaded) = −40 × 1.44 = −57.6 V/V (−10.3 dB loss)',
          note: 'Stage 1 retains only `30.6%` of its unloaded gain because `Ri2 < RC1`.',
        },
        {
          heading: '3. Find Stage 2 Gain & Overall 2-Stage Gain',
          formula: 'Av2 = −40 × (4.7 ∥ 4.7) = −94 V/V   ⇒   Av(total) = (−57.6)(−94) = +5414 V/V (+74.7 dB, 0°)',
          note: 'Two `180°` inversions cancel to a positive (`0°` in-phase) overall output.',
        },
      ],
      finalDesign:
        '`Ri2 = 2.08 kΩ`, `Av1(loaded) = −57.6 V/V` (`−10.3 dB` loading loss), `Av2 = −94 V/V`, `Av(total) = +5414 V/V` (`+74.7 dB`, in-phase).',
    },
    {
      id: 'dp-16-2',
      level: 'Exam / Lab Design',
      title: 'Reverse-Design Single-Stage Cutoffs for a 3-Stage Wideband Cascade',
      scenario:
        'A 3-stage cascaded amplifier built from identical non-interacting stages must achieve an overall passband of `fL(3) ≤ 100 Hz` and `fH(3) ≥ 500 kHz`. Determine the required single-stage cutoffs `fL1` and `fH1`.',
      specs: [
        { label: 'Number of Stages n', value: '3 identical stages' },
        { label: 'Required Overall fL(3)', value: '≤ 100 Hz' },
        { label: 'Required Overall fH(3)', value: '≥ 500 kHz' },
      ],
      deliverables: [
        '3-stage bandwidth shrinkage factor `√(2^(1/3) − 1)`.',
        'Maximum allowed single-stage lower cutoff `fL1`.',
        'Minimum required single-stage upper cutoff `fH1`.',
      ],
      hint: 'Invert the shrinkage formulas: `fL1 = fL(n) · √(2^(1/n) − 1)` and `fH1 = fH(n) / √(2^(1/n) − 1)`.',
      steps: [
        {
          heading: '1. Calculate 3-Stage Shrinkage Factor',
          formula: 'S3 = √(2^(1/3) − 1) = √(1.2599 − 1) = √0.2599 = 0.510',
          note: 'Each identical stage loses nearly half its bandwidth when 3 stages are cascaded.',
        },
        {
          heading: '2. Solve for Single-Stage Lower Cutoff fL1',
          formula: 'fL1 = fL(3) · S3 = 100 Hz × 0.510 = 51.0 Hz  (design each stage for fL1 ≤ 50 Hz)',
          note: 'Each stage must extend almost an octave lower than the final cascade target.',
        },
        {
          heading: '3. Solve for Single-Stage Upper Cutoff fH1',
          formula: 'fH1 = fH(3) / S3 = 500 kHz / 0.510 = 980.4 kHz  (design each stage for fH1 ≥ 1.0 MHz)',
          note: 'Each stage needs nearly `2×` the required final upper cutoff frequency.',
        },
      ],
      finalDesign:
        'Design each individual stage with `fL1 ≤ 50 Hz` and `fH1 ≥ 1.0 MHz` so the 3-stage cascade guarantees `100 Hz – 500 kHz`.',
    },
  ],
  '1.7': [
    {
      id: 'dp-17-1',
      level: 'Standard Design',
      title: 'Design the Stacked DC Bias Network (R1, R2, R3, RC, RE) for a BJT Cascode',
      scenario:
        'Design a BJT Cascode amplifier (`VCC = 15 V`, `ICQ = 1.0 mA`, `β = 100`, `VBE = 0.7 V`) allocating `VRE = 2.0 V`, `VCE1 = 3.0 V`, `VCE2 = 5.0 V`, and `VRC = 5.0 V`.',
      specs: [
        { label: 'Supply VCC', value: '15 V' },
        { label: 'Shared Bias Current ICQ', value: '1.0 mA' },
        { label: 'DC Voltage Budget', value: 'VRE = 2 V, VCE1 = 3 V, VCE2 = 5 V, VRC = 5 V' },
        { label: 'Divider Current Idiv', value: '0.1 mA (10 × IBQ)' },
      ],
      deliverables: [
        'Values of `RC` and `RE`.',
        'Required base voltages `VB1` and `VB2`.',
        '3-resistor bias divider values `R1`, `R2`, `R3` and midband gain into `RL = 10 kΩ`.',
      ],
      hint: 'Check that `VRE + VCE1 + VCE2 + VRC = 15 V`, find `VE1 = 2 V`, `VE2 = VC1 = 5 V`, then add `0.7 V` for `VB1` and `VB2`.',
      steps: [
        {
          heading: '1. Size RE and RC Directly From the Voltage Budget',
          formula: 'RE = 2.0 V / 1.0 mA = 2.0 kΩ   |   RC = 5.0 V / 1.0 mA = 5.0 kΩ (use 4.7 kΩ or 5.1 kΩ)',
          note: 'Both `Q1` and `Q2` sit comfortably in active mode (`VCE1 = 3 V`, `VCE2 = 5 V`).',
        },
        {
          heading: '2. Determine Stacked Base Voltages VB1 and VB2',
          formula: 'VB1 = VE1 + 0.7 = 2.7 V   |   VB2 = VC1 + 0.7 = (2.0 + 3.0) + 0.7 = 5.7 V',
          note: 'Keeping `VB2 = 5.7 V` fixes `VC1 = VE2 = 5.0 V`, guaranteeing `VCE1 = 3.0 V`.',
        },
        {
          heading: '3. Size Divider Chain (R1, R2, R3) & Verify Gain',
          formula: 'R3 = 2.7 V / 0.1 mA = 27 kΩ  |  R2 = (5.7 − 2.7) / 0.11 mA ≈ 27 kΩ  |  R1 = (15 − 5.7) / 0.12 mA ≈ 78 kΩ',
          note: 'Midband gain with `gm = 40 mA/V` and `RL = 10 kΩ`: `Av(Cascode) = −40 × (5.0 ∥ 10) = −133 V/V` (with `CB` grounding `B2`).',
        },
      ],
      finalDesign:
        '`RC = 5.1 kΩ`, `RE = 2.0 kΩ`, `R1 = 75–82 kΩ`, `R2 = 27 kΩ`, `R3 = 27 kΩ`, plus `CB` (`10 µF`) at `VB2` → `ICQ = 1 mA`, `Av ≈ −133 V/V`.',
    },
    {
      id: 'dp-17-2',
      level: 'Exam / Lab Design',
      title: 'Wideband Design Verification: Single CE vs. Cascode Upper Cutoff fH',
      scenario:
        'A wideband video amplifier requires `|Av| = 120 V/V` from a source `Rsig = 1.0 kΩ` using BJTs with `gm = 40 mA/V`, `β = 100`, `Cπ = 10 pF`, and `Cµ = 2.0 pF`. Prove why a Single CE fails a `fH ≥ 5 MHz` spec and verify that a Cascode passes.',
      specs: [
        { label: 'Required Midband Gain', value: '|Av| = 120 V/V (R\'L = 3.0 kΩ)' },
        { label: 'BJT Internal Caps', value: 'Cπ = 10 pF, Cµ = 2.0 pF' },
        { label: 'Source & Input Res.', value: 'Rsig = 1.0 kΩ, rπ = 2.5 kΩ (R\'sig = 714 Ω)' },
        { label: 'Bandwidth Target', value: 'fH ≥ 5.0 MHz' },
      ],
      deliverables: [
        'Miller capacitance `CM,in` and upper cutoff `fH(CE)` for the Single CE stage.',
        'Miller capacitance `CM,in(Cascode)` and open-circuit time constants (`τ1, τ2, τ3`) for the Cascode stage.',
        'Resulting `fH(Cascode)` and Pass/Fail verification.',
      ],
      hint: 'Compute `R\'sig = Rsig ∥ rπ = 714 Ω`, then compare `CM,in = Cµ(1 + 120)` vs. `2·Cµ`.',
      steps: [
        {
          heading: '1. Evaluate Single CE Stage (Miller Dominated)',
          formula: 'CM,in(CE) = 2 pF × (1 + 120) = 242 pF  ⇒  fH(CE) ≈ 1 / [2π · 714 Ω · (10 + 242) pF] = 0.88 MHz (FAIL)',
          note: 'Huge Miller capacitance (`242 pF`) kills the CE bandwidth far below `5 MHz`.',
        },
        {
          heading: '2. Evaluate Cascode Stage (Av1 ≈ −1)',
          formula: 'CM,in(Cascode) = 2 pF × 2 = 4.0 pF  ⇒  Cin = 10 + 4 = 14 pF',
          note: 'Input capacitance drops from `252 pF` down to just `14 pF` (`18×` reduction!).',
        },
        {
          heading: '3. Sum the 3 Cascode Time Constants',
          formula: 'τ1 = 714 Ω·14 pF = 10.0 ns  |  τ2 = 25 Ω·12 pF = 0.3 ns  |  τ3 = 3 kΩ·2 pF = 6.0 ns  ⇒  fH(Cascode) = 1/(2π·16.3 ns) = 9.76 MHz (PASS)',
          note: 'Cascode delivers `9.76 MHz` (`11×` wider bandwidth than CE) with the exact same `120 V/V` gain!',
        },
      ],
      finalDesign:
        'Single CE gives `fH(CE) = 0.88 MHz` (Fail); Cascode achieves `fH(Cascode) = 9.76 MHz` (`> 5 MHz` Pass) at identical `|Av| = 120 V/V`.',
    },
  ],
};

interface TopicDesignProblemsPanelProps {
  topicId: string;
  topicTitle: string;
  isTopicImplemented: boolean;
  onAskTutor: (prompt: string) => void;
}

export const TopicDesignProblemsPanel: React.FC<TopicDesignProblemsPanelProps> = ({
  topicId,
  topicTitle,
  isTopicImplemented,
  onAskTutor,
}) => {
  const problems = TOPIC_DESIGN_PROBLEMS[topicId] ?? [];
  const [revealedSteps, setRevealedSteps] = useState<Record<string, number>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});

  if (!isTopicImplemented || problems.length === 0) {
    return (
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-4">
        <div className="space-y-1">
          <div className="text-xs font-mono font-semibold text-indigo-600">
            TOPIC {topicId} · DESIGN PROBLEMS
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {topicId} {topicTitle} — Design Problems Queued
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            Step-by-step circuit design problems for Topic {topicId} will be unlocked when we build this topic. You can ask the AI Tutor for a worked design problem right away.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onAskTutor(
              `Give me a realistic undergraduate engineering design problem with step-by-step calculations for Unit 1 Topic ${topicId}: ${topicTitle}.`
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Generate Design Problem With AI Tutor
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono font-semibold text-indigo-600 inline-flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5" />
              TOPIC {topicId} · ENGINEERING DESIGN PROBLEMS
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {topicId} {topicTitle} — Design Workshop
            </h2>
            <p className="text-sm text-slate-600 max-w-3xl">
              Reveal one calculation step at a time during lecture or lab so students can attempt each equation before seeing the verified component values.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onAskTutor(
                `Create a brand-new numerical circuit design problem (with different supply voltage and target specs) for Unit 1 Topic ${topicId}: ${topicTitle}.`
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            New Problem Variation
          </button>
        </div>
      </section>

      {/* Design Problem Cards */}
      {problems.map((prob, idx) => {
        const shownCount = revealedSteps[prob.id] ?? 0;
        const allShown = shownCount >= prob.steps.length;
        const hintVisible = Boolean(showHints[prob.id]);

        return (
          <section
            key={prob.id}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden"
          >
            {/* Problem Title Bar */}
            <div className="px-5 sm:px-6 py-4 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-mono font-semibold text-indigo-600">
                  DESIGN PROBLEM {idx + 1} · {prob.level.toUpperCase()}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  {prob.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setShowHints((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 hover:bg-amber-100 transition-colors whitespace-nowrap"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {hintVisible ? 'Hide Hint' : 'Show Hint'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setRevealedSteps((prev) => ({
                      ...prev,
                      [prob.id]: allShown ? 0 : prob.steps.length,
                    }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  {allShown ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      Hide Solution
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      Show Full Solution
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              {/* Scenario Statement */}
              <div className="text-sm sm:text-base text-slate-800 leading-relaxed">
                <RichMathText text={prob.scenario} inline />
              </div>

              {/* Specs Grid + Deliverables */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2">
                  <div className="text-[11px] font-mono font-bold text-slate-600 uppercase">
                    Given Design Specifications
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {prob.specs.map((sp) => (
                      <div
                        key={sp.label}
                        className="rounded-lg bg-white border border-slate-200 px-3 py-2"
                      >
                        <div className="text-[11px] font-mono text-slate-500">
                          {sp.label}
                        </div>
                        <div className="text-xs sm:text-sm font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                          <RichMathText text={sp.value} inline />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-4 space-y-2">
                  <div className="text-[11px] font-mono font-bold text-indigo-800 uppercase">
                    Determine / Design
                  </div>
                  <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-sm text-slate-800 leading-snug">
                    {prob.deliverables.map((item) => (
                      <li key={item}>
                        <RichMathText text={item} inline />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Optional Hint Box */}
              {hintVisible && (
                <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-950 flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Design Hint: </strong>
                    <RichMathText text={prob.hint} inline />
                  </div>
                </div>
              )}

              {/* Step-by-Step Interactive Solution Controls */}
              <div className="pt-2 border-t border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono font-bold text-slate-700">
                    STEP-BY-STEP WORKED DESIGN ({shownCount} / {prob.steps.length} STEPS REVEALED)
                  </div>

                  <div className="flex items-center gap-2">
                    {!allShown && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSteps((prev) => ({
                            ...prev,
                            [prob.id]: Math.min(prob.steps.length, (prev[prob.id] ?? 0) + 1),
                          }))
                        }
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
                      >
                        Reveal Step {shownCount + 1}
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {shownCount > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSteps((prev) => ({ ...prev, [prob.id]: 0 }))
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* Revealed Steps */}
                {shownCount > 0 && (
                  <div className="space-y-2.5">
                    {prob.steps.slice(0, shownCount).map((st) => (
                      <div
                        key={st.heading}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5"
                      >
                        <div className="text-xs sm:text-sm font-bold text-slate-900">
                          {st.heading}
                        </div>
                        <MathFormula formula={st.formula} display />
                        <p className="text-xs sm:text-sm text-slate-700 leading-snug">
                          <RichMathText text={st.note} inline />
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Final Verified Design Summary (shown once all steps are revealed) */}
                {allShown && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-950 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Final Verified Design: </strong>
                      <RichMathText text={prob.finalDesign} inline />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
};
