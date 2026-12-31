import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import { MathFormula, RichMathText, formatProseNotation, renderSvgNotation } from './MathFormula';
import { Topic15NumericalProblems } from './Topic15NumericalProblems';
import { UNIT_345_DESIGN_PROBLEMS } from '../data/unit345Problems';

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
    bullets?: string[];
    visual?: 'bjt-qpoint-loadline' | 'bjt-dc-thevenin';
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
          note: 'Class A guarantees `360°` linear amplification for tiny `5 mV` signals where very little power is used.',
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
    {
      id: 'dp-15-3',
      level: 'Standard Design',
      title: 'Find the DC Operating Point (Q-Point) of an RC-Coupled BJT Amplifier',
      scenario:
        'A voltage-divider biased RC-coupled CE BJT amplifier operates from `VCC = 15 V` with `R1 = 40 kΩ`, `R2 = 10 kΩ`, `RC = 2.2 kΩ`, `RE = 1.0 kΩ`, and an AC-coupled load `RL = 10 kΩ` (`CC1 = 10 µF`, `CC2 = 10 µF`, `CE = 100 µF`). Using a Silicon NPN BJT with `β = 100` and `VBE = 0.7 V`, determine the exact DC Q-point `(VCEQ, ICQ)` and verify that the transistor is biased in the active region.',
      specs: [
        { label: 'Supply VCC', value: '15 V' },
        { label: 'Bias Divider R1, R2', value: 'R1 = 40 kΩ, R2 = 10 kΩ' },
        { label: 'RC, RE & AC Load RL', value: 'RC = 2.2 kΩ, RE = 1.0 kΩ, RL = 10 kΩ' },
        { label: 'BJT Parameters', value: 'β = 100, VBE = 0.7 V' },
      ],
      deliverables: [
        'Thevenin equivalent bias voltage `Vth` and resistance `Rth` at the base.',
        'Quiescent currents `IBQ`, `ICQ`, and `IEQ`.',
        'DC node voltages (`VB`, `VE`, `VC`), collector-emitter voltage `VCEQ`, and DC load-line verification.',
      ],
      hint: 'At DC (`f = 0 Hz`), open-circuit `CC1`, `CC2`, and `CE` (`RL` has zero effect on the Q-point and `RE` stays in the DC loop). Replace `R1`, `R2`, and `VCC` with their Thevenin equivalent `(Vth, Rth)` before writing base-emitter KVL.',
      steps: [
        {
          heading: '1. Form the DC Equivalent Circuit & Base Thevenin Equivalent',
          formula: 'Vth = VCC · R2 / (R1 + R2) = 15 × 10 / (40 + 10) = 3.00 V   |   Rth = R1 ∥ R2 = (40 × 10) / 50 = 8.00 kΩ',
          note: 'All capacitors (`CC1`, `CC2`, `CE`) act as open circuits at DC, so `RL` is isolated and `RE` remains unbypassed in the DC loop. Note `Rth = 8.0 kΩ ≤ 0.1·β·RE = 10 kΩ` (stiff divider).',
          visual: 'bjt-dc-thevenin',
        },
        {
          heading: '2. Apply Base-Emitter KVL to Solve for IBQ, ICQ, and IEQ',
          formula: 'IBQ = (Vth − VBE) / (Rth + (β + 1)·RE) = (3.00 − 0.70) / (8.00 kΩ + 101 × 1.0 kΩ) = 2.30 / 109 kΩ = 21.1 µA',
          note: 'Multiply by `β` and `(β + 1)`: `ICQ = β·IBQ = 100 × 21.1 µA = 2.11 mA`, and `IEQ = (β + 1)·IBQ = 2.13 mA`.',
        },
        {
          heading: '3. Compute Node Voltages and Collector-Emitter Voltage VCEQ',
          formula: 'VC = VCC − ICQ·RC = 15 − (2.11 mA)(2.2 kΩ) = 10.36 V   |   VE = IEQ·RE = 2.13 V   ⇒   VCEQ = VC − VE = 8.23 V',
          note: 'Base voltage is `VB = VE + VBE = 2.13 + 0.70 = 2.83 V` (matching `Vth − IBQ·Rth = 3.00 − 0.17 = 2.83 V`).',
        },
        {
          heading: '4. Verify Active-Region Operation on the DC Load Line',
          formula: 'VCE(cutoff) = VCC = 15.0 V   |   IC(sat) = VCC / (RC + RE) = 15.0 / 3.2 kΩ = 4.69 mA',
          note: 'This step checks two practical questions: (1) Is the BJT really acting as a linear amplifier (Active Region)? and (2) Does the Q-point leave balanced room for an AC wave to swing without clipping?',
          bullets: [
            '**Active Region check (`VC > VB`):** For an NPN amplifier, the Base–Emitter junction must be forward-biased (`VB = 2.83 V > VE = 2.13 V` ✓) and the Collector–Base junction must be reverse-biased (`VC = 10.36 V > VB = 2.83 V` ✓). That proves the transistor is in the **Active Region**, not saturated.',
            '**Safe margin above Saturation (`VCEQ ≫ VCE(sat)`):** In saturation the BJT acts like a closed switch with `VCE(sat) ≈ 0.2 V`, flattening the bottom of the output wave. At `VCEQ = 8.23 V`, we sit far above `0.2 V`.',
            '**Centered near `VCC / 2 = 7.5 V`:** Because `VCE` can only swing between `~0 V` (saturation) and `15 V` (cutoff), sitting near halfway (`8.23 V ≈ 7.5 V`) gives the AC output wave almost equal room to swing upward and downward without clipping.',
            '**Why `ICQ ≈ 45%` of `IC(sat)`:** Collector current along the DC load line spans from `0 mA` (cutoff) to `IC(sat) = 4.69 mA` (saturation). Since `2.11 mA / 4.69 mA = 45%`, the Q-point sits right near the `50%` middle of the load line.',
          ],
          visual: 'bjt-qpoint-loadline',
        },
      ],
      finalDesign:
        'DC Q-Point: `ICQ = 2.11 mA`, `VCEQ = 8.23 V` (`IBQ = 21.1 µA`, `IEQ = 2.13 mA`, `VB = 2.83 V`, `VE = 2.13 V`, `VC = 10.36 V`) — verified Active Region near the center of the `15 V / 4.69 mA` DC load line.',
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
  '1.8': [
    {
      id: 'dp-18-1',
      level: 'Standard Design',
      title: 'Design a Darlington Emitter-Follower Buffer for a High-Z Sensor',
      scenario:
        'Design a DC-biased Darlington Emitter Follower from `VCC = 12 V` using matched silicon BJTs (`β1 = β2 = 100`, `VBE = 0.7 V`) to drive an `RL = 100 Ω` load from a sensor with `Rsig = 20 kΩ` at `IE2 = 10 mA`, ensuring input loading loss stays under `10%`.',
      specs: [
        { label: 'Supply VCC', value: '12 V' },
        { label: 'Bias Current IE2', value: '10 mA (re2 = 2.5 Ω)' },
        { label: 'Transistors Q1, Q2', value: 'β1 = β2 = 100, VBE(total) = 1.4 V' },
        { label: 'Source & Load', value: 'Rsig = 20 kΩ, RL = 100 Ω' },
      ],
      deliverables: [
        'Emitter resistor `RE` for `VE2 = 5.0 V` (centered swing) and required `VB1`.',
        'Single bias resistor `RB` from `+VCC` to `B1` (or stiff high-Z divider) and effective `Ri(Darlington)`.',
        'Verify loaded voltage transfer `vo / vs` and compare with a Single Emitter Follower.',
      ],
      hint: 'Remember `VB1 = VE2 + 1.4 V`, `IB1 = IE2 / [(β1+1)(β2+1)]`, and `Rib ≈ (β1+1)(β2+1)·(RE∥RL)`.',
      steps: [
        {
          heading: '1. Size RE and Compute Required Base Bias Current IB1',
          formula: 'RE = 5.0 V / 10 mA = 500 Ω (use 470 Ω)  |  IB1 = 10 mA / (101 × 101) = 0.98 µA',
          note: 'Notice that `10 mA` of emitter current requires less than `1 µA` of base drive!',
        },
        {
          heading: '2. Size Bias Resistor RB for VB1 = 5.0 + 1.4 = 6.4 V',
          formula: 'RB = (VCC − VB1) / IB1 = (12 − 6.4) V / 0.98 µA ≈ 5.7 MΩ  (or use 470 kΩ / 560 kΩ divider with bootstrap)',
          note: 'With `RB` large (e.g. `500 kΩ` bootstrapped to `> 2 MΩ`), `Rib = 101² × (470∥100) = 842 kΩ`, giving `Ri ≈ 600 kΩ ≫ 20 kΩ`.',
        },
        {
          heading: '3. Verify Loaded Voltage Transfer vs. Single CC',
          formula: 'Darlington: vo/vs ≈ [600/(20+600)] × 0.95 = 0.92 (92%)   vs.   Single CC: Rib = 8.5 kΩ ⇒ vo/vs = 0.29 (29%)',
          note: 'The Darlington buffer preserves `92%` of the sensor voltage where a single BJT loses over `70%`!',
        },
      ],
      finalDesign:
        '`RE = 470 Ω`, `IE2 ≈ 10 mA`, `VB1 = 6.4 V`, `Ri ≥ 600 kΩ` → delivers `92%` of `vs` into `RL = 100 Ω` with `< 1 µA` base current.',
    },
    {
      id: 'dp-18-2',
      level: 'Exam / Lab Design',
      title: 'Design a Microcontroller-Driven Darlington Relay / Motor Switch',
      scenario:
        'A `3.3 V` microcontroller GPIO pin can safely supply at most `IB1(max) = 1.0 mA`. Design a Darlington switching stage (`β1 = 80`, `β2 = 50`, `VBE(total) = 1.4 V`, `VCE(sat) = 0.9 V`) to energize a `12 V`, `1.2 A` DC solenoid coil.',
      specs: [
        { label: 'MCU Drive Output', value: '3.3 V logic, IB1 ≤ 1.0 mA' },
        { label: 'Solenoid Load', value: '12 V rail, IC2 = 1.2 A' },
        { label: 'Darlington Params', value: 'β1 = 80, β2 = 50, VBE(total) = 1.4 V' },
        { label: 'Saturation Target', value: 'Overdrive factor = 2× minimum IB1' },
      ],
      deliverables: [
        'Minimum base current `IB1(min)` and `2×` overdriven base current `IB1`.',
        'Series base limiting resistor `RB` from the `3.3 V` GPIO pin.',
        'Power dissipated in the Darlington package when ON (`PD = IC2 · VCE(sat)`) and heatsink check.',
      ],
      hint: 'Compute `β(Darlington) ≈ β1·β2`, find `IB1 = 2 · (IC2 / β(Darlington))`, then apply Ohm’s law `RB = (3.3 V − 1.4 V) / IB1`.',
      steps: [
        {
          heading: '1. Find Composite β and Required Overdriven Base Current',
          formula: 'β(Darlington) = 80 × 50 + 80 + 50 = 4130  ⇒  IB1(min) = 1.2 A / 4130 = 0.29 mA  ⇒  IB1(sat) = 0.58 mA',
          note: '`0.58 mA` is safely below the MCU’s `1.0 mA` limit (`2×` saturation overdrive guarantees solid ON switching).',
        },
        {
          heading: '2. Compute Series Base Resistor RB',
          formula: 'RB = (3.3 V − VBE(total)) / IB1 = (3.3 − 1.4) V / 0.58 mA = 3.28 kΩ  ⇒  choose standard 3.3 kΩ',
          note: 'Always subtract the full `1.4 V` double junction drop—forgetting the second `0.7 V` would under-drive the switch!',
        },
        {
          heading: '3. Check Power Dissipation & Flyback Protection',
          formula: 'PD = IC2 · VCE(sat) = 1.2 A × 0.9 V = 1.08 W  (+ add 1N4007 flyback diode across solenoid coil)',
          note: 'Because `VCE(sat) ≈ 0.9 V` is higher than a single BJT (`0.2 V`), a TO-220 package (e.g., TIP120) with a small clip-on heatsink is recommended.',
        },
      ],
      finalDesign:
        'Use `RB = 3.3 kΩ` (draws `0.58 mA` from `3.3 V` MCU), TO-220 Darlington (`PD = 1.08 W`), and a reverse flyback diode across the `12 V` coil.',
    },
  ],
  '1.9': [
    {
      id: 'dp-19-1',
      level: 'Standard Design',
      title: 'Design a Symmetric MOS Differential Pair for Target Overdrive & Full-Steering Range',
      scenario:
        'Design a matched NMOS differential pair powered from `±2.5 V` rails with a tail current source `ISS = 0.8 mA`. Use `kn\' = 200 µA/V²` and `Vtn = 0.5 V`. Size `(W/L)` so each transistor operates at quiescent overdrive `VOV = 0.25 V`, and select equal drain resistors `RD` to set quiescent drain voltages `VD1 = VD2 = +1.5 V`.',
      specs: [
        { label: 'Supply Rails', value: 'VDD = +2.5 V, −VSS = −2.5 V' },
        { label: 'Tail Bias Current', value: 'ISS = 0.8 mA (ID1 = ID2 = 0.4 mA)' },
        { label: 'MOSFET Process', value: 'kn\' = 200 µA/V², Vtn = 0.5 V, VOV = 0.25 V' },
        { label: 'Quiescent Drain Bias', value: 'VD1 = VD2 = +1.5 V' },
      ],
      deliverables: [
        'Required aspect ratio `W/L` for matched transistors `M1` and `M2`.',
        'Drain load resistors `RD` and quiescent source voltage `VS` (with `vG1 = vG2 = 0 V`).',
        'Saturation check (`VDS > VOV`) and full current-steering input threshold `|vid(max)|`.',
      ],
      hint: 'In DC balance, `ID = ISS / 2 = 0.4 mA`. Plug `ID` and `VOV = 0.25 V` into `ID = (1/2) kn\' (W/L) VOV²`, then find `RD = (VDD − VD) / ID` and `|vid(max)| = √2 · VOV`.',
      steps: [
        {
          heading: '1. Find Quiescent Drain Current & Aspect Ratio W/L',
          formula: 'ID1 = ID2 = ISS / 2 = 0.4 mA  ⇒  W/L = 2·ID / (kn\' · VOV²) = 2(0.4 mA) / (0.2 mA/V² · 0.0625 V²) = 64',
          note: 'Both `M1` and `M2` are drawn identically with `W/L = 64` (common-centroid layout on silicon) to preserve symmetry.',
        },
        {
          heading: '2. Size Equal Drain Resistors RD & Locate Common-Source Node VS',
          formula: 'RD = (VDD − VD) / ID = (2.5 − 1.5) V / 0.4 mA = 2.5 kΩ  |  VGS = Vtn + VOV = 0.75 V  ⇒  VS = 0 − 0.75 = −0.75 V',
          note: 'Verify saturation: `VDS = VD − VS = 1.5 − (−0.75) = 2.25 V ≫ VOV = 0.25 V` (deep in saturation!).',
        },
        {
          heading: '3. Compute Full Current-Steering Threshold |vid(max)|',
          formula: '|vid(max)| = √2 · VOV = 1.414 × 0.25 V = 0.354 V',
          note: 'For `vid ≥ +0.354 V`, `iD1 = 0.8 mA` and `iD2 = 0 mA`; for `vid ≤ −0.354 V`, `iD2 = 0.8 mA` and `iD1 = 0 mA`.',
        },
      ],
      finalDesign:
        'Use matched `M1, M2` with `W/L = 64`, `RD = 2.5 kΩ`, `VS = −0.75 V`, `VDS = 2.25 V` (saturated), and full-steering boundary `|vid(max)| = 0.354 V`.',
    },
    {
      id: 'dp-19-2',
      level: 'Exam / Lab Design',
      title: 'Determine Input Common-Mode Range (ICMR) & Large-Signal Differential Steering',
      scenario:
        'Using the differential pair from Problem 1 (`VDD = +2.5 V`, `−VSS = −2.5 V`, `ISS = 0.8 mA`, `RD = 2.5 kΩ`, `Vtn = 0.5 V`, `VOV = 0.25 V`, and minimum voltage needed across the tail current source `VCS = 0.4 V`), find the valid Input Common-Mode Range (`VCM(min)` to `VCM(max)`), and calculate exact drain currents `iD1`, `iD2` and differential output `vod = vD2 − vD1` when `vid = +0.20 V` (at `VCM = 0 V`).',
      specs: [
        { label: 'Bias & Loads', value: 'VDD = ±2.5 V, ISS = 0.8 mA, RD = 2.5 kΩ' },
        { label: 'Device Parameters', value: 'Vtn = 0.5 V, VOV = 0.25 V, VGS = 0.75 V' },
        { label: 'Tail Source Min. Voltage', value: 'VCS = 0.4 V above −VSS' },
        { label: 'Large-Signal Test', value: 'Apply vid = +0.20 V at VCM = 0 V' },
      ],
      deliverables: [
        'Upper common-mode limit `VCM(max)` (where M1/M2 leave saturation) and lower limit `VCM(min)` (minimum voltage across tail source).',
        'Exact large-signal drain currents `iD1` and `iD2` at `vid = +0.20 V`.',
        'Resulting drain voltages `vD1`, `vD2`, and differential output `vod = vD2 − vD1`.',
      ],
      hint: 'Check `|vid| < √2·VOV` first, then substitute `x = vid / (2·VOV)` into `iD1,2 = (ISS/2) ± (ISS/2)·(vid/VOV)·√(1 − (vid / (2·VOV))²)`.',
      steps: [
        {
          heading: '1. Compute Upper & Lower Common-Mode Limits (ICMR)',
          formula: 'VCM(max) = VDD − (ISS/2)·RD + Vtn = 2.5 − 1.0 + 0.5 = +2.00 V  |  VCM(min) = −VSS + VCS + VGS = −2.5 + 0.4 + 0.75 = −1.35 V',
          note: 'Total allowable common-mode swing is `3.35 V` (`−1.35 V ≤ VCM ≤ +2.00 V`). Beyond `+2.00 V`, `M1, M2` enter triode; below `−1.35 V`, the tail source drops out.',
        },
        {
          heading: '2. Evaluate Large-Signal Current Steering at vid = +0.20 V',
          formula: 'vid / VOV = 0.20 / 0.25 = 0.80  ⇒  √(1 − (0.80/2)²) = √(1 − 0.16) = 0.9165  ⇒  ΔiD = (0.4 mA)(0.80)(0.9165) = 0.293 mA',
          note: 'Thus `iD1 = 0.400 + 0.293 = 0.693 mA` (`86.6%` of `ISS`) and `iD2 = 0.400 − 0.293 = 0.107 mA` (`13.4%` of `ISS`). Check KCL: `0.693 + 0.107 = 0.800 mA`!',
        },
        {
          heading: '3. Find Drain Voltages & Differential Output vod',
          formula: 'vD1 = 2.5 − (0.693 mA)(2.5 kΩ) = +0.768 V  |  vD2 = 2.5 − (0.107 mA)(2.5 kΩ) = +2.233 V  ⇒  vod = vD2 − vD1 = +1.465 V',
          note: 'Notice that `iD1 − iD2 = 0.586 mA`, and `vod = (iD1 − iD2)·RD = 0.586 mA × 2.5 kΩ = +1.465 V`. Both transistors stay cleanly saturated.',
        },
      ],
      finalDesign:
        'Valid ICMR is `−1.35 V ≤ VCM ≤ +2.00 V` (`3.35 V` window). At `vid = +0.20 V`, `iD1 = 0.693 mA`, `iD2 = 0.107 mA`, and `vod = +1.465 V`.',
    },
  ],
  '1.10': [
    {
      id: 'dp-110-1',
      level: 'Standard Design',
      title: 'Small-Signal Differential Gain, Output Resistance & Single-Ended CMRR Design',
      scenario:
        'A matched NMOS differential pair is biased with tail current `ISS = 0.8 mA` at quiescent overdrive `VOV = 0.20 V`. Each MOSFET has Early voltage `VA = 40 V` (`ro = VA / ID`), and equal drain resistors `RD = 5 kΩ` are connected to `+VDD`. The tail current source has finite output resistance `RSS = 40 kΩ`. Find exact differential gain `Ad` (both differential and single-ended outputs), differential output resistance `Rod`, and single-ended `CMRR` in dB.',
      specs: [
        { label: 'Bias Point', value: 'ISS = 0.8 mA (ID = 0.4 mA each), VOV = 0.20 V' },
        { label: 'Channel-Length Mod.', value: 'VA = 40 V ⇒ ro = 100 kΩ' },
        { label: 'Drain Loads', value: 'RD1 = RD2 = 5.0 kΩ' },
        { label: 'Tail Source Output Res.', value: 'RSS = 40 kΩ' },
      ],
      deliverables: [
        'Small-signal transconductance `gm` and device output resistance `ro`.',
        'Differential-output gain `Ad` and single-ended gain `|Ad(SE)|` (including `ro`).',
        'Differential output resistance `Rod` and single-ended `CMRR` (linear and in dB).',
      ],
      hint: 'Compute `gm = ISS / VOV` and `ro = VA / (ISS/2)` first. Remember to include `RD ∥ ro` in `Ad`, and use `2·RSS` in the common-mode half-circuit!',
      steps: [
        {
          heading: '1. Compute Small-Signal Parameters gm & ro',
          formula: 'ID = ISS / 2 = 0.4 mA  |  gm = 2·ID / VOV = 0.8 mA / 0.20 V = 4.0 mA/V  |  ro = VA / ID = 40 V / 0.4 mA = 100 kΩ',
          note: 'Effective drain load per half-circuit is `RD ∥ ro = 5 kΩ ∥ 100 kΩ = 4.762 kΩ` (a `4.8%` drop from finite `ro`).',
        },
        {
          heading: '2. Evaluate Differential & Single-Ended Gains + Output Resistance',
          formula: 'Ad = gm·(RD∥ro) = 4.0 × 4.762 = 19.05 V/V (25.6 dB)  |  |Ad(SE)| = 9.52 V/V (19.6 dB)  |  Rod = 2·(RD∥ro) = 9.52 kΩ',
          note: 'Taking output single-endedly drops voltage gain by exactly half (`−6.0 dB`).',
        },
        {
          heading: '3. Compute Single-Ended Common-Mode Gain & CMRR',
          formula: '|Acm(SE)| = RD / (1/gm + 2·RSS) = 5 kΩ / (0.25 kΩ + 80 kΩ) = 0.0623 V/V  ⇒  CMRR(SE) = 9.52 / 0.0623 = 152.8 (43.7 dB)',
          note: 'Quick check using `1/2 + gm·RSS`: `0.5 + (4.0 mA/V)(40 kΩ) = 160.5` (`44.1 dB`, close to exact `43.7 dB` with `ro`).',
        },
      ],
      finalDesign:
        '`gm = 4.0 mA/V`, `Ad = 19.05 V/V` (`25.6 dB`), `|Ad(SE)| = 9.52 V/V`, `Rod = 9.52 kΩ`, and single-ended `CMRR = 43.7 dB`.',
    },
    {
      id: 'dp-110-2',
      level: 'Exam / Lab Design',
      title: 'Sizing Tail Resistance RSS to Meet an 80 dB CMRR Spec Under 2% Load Mismatch',
      scenario:
        'An integrated instrumentation front-end uses a MOS differential pair with differential output (`vod = vd2 − vd1`), `gm = 2.5 mA/V`, and nominal `RD = 4 kΩ` (`ro ≫ RD`). Manufacturing tolerances introduce up to `ΔRD / RD = 2%` resistor mismatch between the two drain loads. Determine the minimum tail current-source output resistance `RSS` required to guarantee `CMRR ≥ 80 dB`, and verify the resulting output hum when `vcm = 100 mV` accompanies a `1 mV` signal.',
      specs: [
        { label: 'Target CMRR', value: '≥ 80 dB (10,000 V/V)' },
        { label: 'Transconductance', value: 'gm = 2.5 mA/V (1/gm = 400 Ω)' },
        { label: 'Load Tolerance', value: 'RD = 4 kΩ, ΔRD / RD = 2% (ΔRD = 80 Ω)' },
        { label: 'Interference Test', value: 'vid = 1 mV, vcm = 100 mV' },
      ],
      deliverables: [
        'Differential gain `Ad` and maximum allowable common-mode-to-differential gain `|Acm(diff)|`.',
        'Minimum required tail output resistance `RSS` to hit `CMRR = 80 dB`.',
        'Output desired signal amplitude vs. leaked common-mode hum amplitude.',
      ],
      hint: 'Convert `80 dB` to linear (`10^(80/20) = 10,000`) and solve `CMRR(diff) = (1 + 2·gm·RSS) / (ΔRD / RD) ≥ 10,000` for `RSS`.',
      steps: [
        {
          heading: '1. Convert Target CMRR to Linear Ratio & Find Ad',
          formula: 'CMRR(linear) = 10^(80/20) = 10,000  |  Ad = gm·RD = (2.5 mA/V)(4 kΩ) = 10.0 V/V (20 dB)',
          note: 'To reach `CMRR ≥ 10,000` with `Ad = 10`, the leaked differential common-mode gain must stay below `|Acm(diff)| ≤ 10 / 10,000 = 0.001 V/V` (`−60 dB`).',
        },
        {
          heading: '2. Solve for Minimum Tail Resistance RSS',
          formula: '(1 + 2·gm·RSS) / 0.02 ≥ 10,000  ⇒  2·gm·RSS ≥ 199  ⇒  RSS ≥ 199 / (2 × 2.5 mA/V) = 39.8 kΩ',
          note: 'Choose `RSS ≥ 40 kΩ` (easily achieved with a simple NMOS current source; a cascode tail source provides `> 500 kΩ` for extra margin!).',
        },
        {
          heading: '3. Verify Signal vs. Leaked Hum at the Output',
          formula: 'vo(signal) = Ad·vid = 10 × 1 mV = 10.0 mV  |  vo(hum) = |Acm(diff)|·vcm = 0.001 × 100 mV = 0.10 mV',
          note: 'Even though the `100 mV` hum is `100×` stronger than the `1 mV` signal at the input, at the output the desired signal is `100×` stronger (`+40 dB` SNR)!',
        },
      ],
      finalDesign:
        'Use a tail current source with `RSS ≥ 40 kΩ` (or cascode tail for margin) to guarantee `CMRR ≥ 80 dB` even under `2%` load mismatch, suppressing `100 mV` hum to just `0.10 mV`.',
    },
  ],
  '1.11': [
    {
      id: 'dp-111-1',
      level: 'Standard Design',
      title: 'Design a Plain BJT Differential Amplifier for Gain, Rid & Single-Ended CMRR',
      scenario:
        'A matched NPN BJT differential pair (`β = 120`, `VT = 25 mV`, `VA = 100 V`) operates from `±5 V` supplies with tail current `IEE = 1.2 mA` (`REE = 50 kΩ`). Choose equal collector resistors `RC` to set quiescent collector voltages `VC1 = VC2 = +2.6 V`, then calculate differential gain `Ad` (including `ro`), differential input resistance `Rid`, and single-ended `CMRR` in dB.',
      specs: [
        { label: 'Supply Rails', value: 'VCC = +5 V, −VEE = −5 V' },
        { label: 'Tail Current Source', value: 'IEE = 1.2 mA, REE = 50 kΩ' },
        { label: 'BJT Parameters', value: 'β = 120 (α = 0.9917), VT = 25 mV, VA = 100 V' },
        { label: 'Quiescent Collectors', value: 'VC1 = VC2 = +2.6 V' },
      ],
      deliverables: [
        'Collector resistors `RC` and small-signal parameters `gm`, `re`, `rπ`, and `ro`.',
        'Differential-output gain `Ad = vod / vid` and differential input resistance `Rid`.',
        'Single-ended common-mode gain `|Acm(SE)|` and single-ended `CMRR` (dB).',
      ],
      hint: 'In balance, `IE = IEE / 2 = 0.6 mA` and `IC = α·IE`. Find `RC = (VCC − VC) / IC`, `gm = IC / VT`, `rπ = β / gm`, `Rid = 2·rπ`, and use `2·REE` in the CM half-circuit.',
      steps: [
        {
          heading: '1. Size Collector Resistors RC & Find Small-Signal Parameters',
          formula: 'IE = 0.60 mA, IC = 0.595 mA  ⇒  RC = (5.0 − 2.6) / 0.595 mA = 4.03 kΩ (use 4.0 kΩ)',
          note: 'Small-signal parameters: `gm = 0.595 / 0.025 = 23.8 mA/V`, `re = 25 / 0.6 = 41.7 Ω`, `rπ = 120 / 23.8 = 5.04 kΩ`, and `ro = 100 V / 0.595 mA = 168 kΩ`.',
        },
        {
          heading: '2. Compute Differential Gain Ad & Input Resistance Rid',
          formula: 'RC ∥ ro = 4.0 ∥ 168 = 3.91 kΩ  ⇒  Ad = gm·(RC∥ro) = 23.8 × 3.91 = 93.0 V/V (39.4 dB)  |  Rid = 2·rπ = 10.1 kΩ',
          note: 'Notice how much higher `Ad` (`93 V/V`) is compared to a MOSFET pair at the same `1.2 mA` tail current, but `Rid` is finite at `10.1 kΩ`!',
        },
        {
          heading: '3. Evaluate Single-Ended Common-Mode Gain & CMRR',
          formula: '|Acm(SE)| = α·RC / (re + 2·REE) = 0.992 × 4.0 kΩ / (0.042 + 100) kΩ = 0.0397 V/V  ⇒  CMRR(SE) = (93.0 / 2) / 0.0397 = 1171 (61.4 dB)',
          note: 'Even single-ended output achieves `61.4 dB` CMRR because BJT `gm·REE` (`23.8 mA/V × 50 kΩ = 1190`) is huge!',
        },
      ],
      finalDesign:
        'Use `RC = 4.0 kΩ`, yielding `gm = 23.8 mA/V`, `Ad = 93.0 V/V` (`39.4 dB`), `Rid = 10.1 kΩ`, and single-ended `CMRR = 61.4 dB`.',
    },
    {
      id: 'dp-111-2',
      level: 'Exam / Lab Design',
      title: 'Add Emitter Degeneration Re to Boost Rid ≥ 50 kΩ & Expand Linear Range',
      scenario:
        'A sensor with source resistance `Rsig = 5 kΩ` feeds a BJT differential pair (`IEE = 1.0 mA`, `β = 100`, `VT = 25 mV`, `RC = 5 kΩ`, `ro ≫ RC`). A plain pair (`Re = 0`) only has `Rid = 10.1 kΩ`, causing severe `33%` input loading and distorting signals above `15 mV`. Choose equal emitter degeneration resistors `Re` so `Rid ≥ 50 kΩ`, then find the new stabilized gain `Ad`, input loading efficiency, and expanded linear input window.',
      specs: [
        { label: 'Bias & Transistors', value: 'IEE = 1.0 mA (re = 50 Ω), β = 100, RC = 5 kΩ' },
        { label: 'Target Input Resistance', value: 'Rid ≥ 50 kΩ (for Rsig = 5 kΩ)' },
        { label: 'Topology Upgrade', value: 'Insert matched Re in each emitter lead' },
        { label: 'Goal', value: 'Size Re, compute new Ad & linear range' },
      ],
      deliverables: [
        'Minimum emitter degeneration resistor `Re` to achieve `Rid ≥ 50 kΩ`.',
        'New differential voltage gain `Ad` (and comparison with plain `Re = 0` gain).',
        'Improved input voltage transfer factor `Rid / (Rsig + Rid)` and linear range boost.',
      ],
      hint: 'Solve `Rid = 2(β + 1)(re + Re) ≥ 50 kΩ` for `Re`, then compute `Ad = α·RC / (re + Re)` and expansion factor `1 + Re / re`.',
      steps: [
        {
          heading: '1. Size Emitter Degeneration Resistor Re for Rid ≥ 50 kΩ',
          formula: 're = VT / (IEE/2) = 25 mV / 0.5 mA = 50 Ω  ⇒  2(101)(50 + Re) ≥ 50,000  ⇒  Re ≥ 247.5 − 50 = 197.5 Ω',
          note: 'Choose standard `Re = 200 Ω` in each emitter lead, giving `Rid = 2(101)(250 Ω) = 50.5 kΩ` (`5×` larger than the plain pair!).',
        },
        {
          heading: '2. Calculate Stabilized Differential Gain Ad',
          formula: 'Ad = α·RC / (re + Re) = 0.99 × 5000 Ω / (50 + 200) Ω = 19.8 V/V (25.9 dB)   [vs. 99 V/V plain]',
          note: 'Because `Re` (`200 Ω`) is `4×` larger than `re` (`50 Ω`), the gain is now mostly set by the precision resistor ratio `RC / Re` and varies far less with temperature!',
        },
        {
          heading: '3. Verify Loading Improvement & Expanded Linear Range',
          formula: 'ηin = 50.5 / (5 + 50.5) = 91.0% (up from 66.9%)  |  Linear Expansion = (re + Re) / re = 5.0×  (±250 mV range!)',
          note: 'Trading `14 dB` of excess open-loop gain wins `5×` wider linear input swing, `5×` higher `Rid`, and rock-solid thermal stability.',
        },
      ],
      finalDesign:
        'Insert matched `Re = 200 Ω` emitter resistors: `Rid` rises to `50.5 kΩ` (`91%` signal transfer from `5 kΩ` source), `Ad = 19.8 V/V`, and linear input range expands `5×`!',
    },
  ],
  '1.12': [
    {
      id: 'dp-112-1',
      level: 'Standard Design',
      title: 'MOS Differential Pair Offset Budget & Overdrive Sizing for VOS(rms) ≤ 4 mV',
      scenario:
        'An IC designer builds a matched NMOS differential pair with resistor tolerance `ΔRD / RD = 2%`, aspect-ratio tolerance `Δ(W/L)/(W/L) = 1.5%`, and threshold mismatch `ΔVt = 2.5 mV`. If the pair is biased at `VOV = 0.30 V`, compute the worst-case and RMS input offset voltage `VOS`, check the DC output shift when `Ad = 100 V/V`, and determine the maximum overdrive `VOV` allowed if the spec tightens to `VOS(rms) ≤ 3.5 mV`.',
      specs: [
        { label: 'Load & W/L Tolerance', value: 'ΔRD/RD = 2.0%, Δ(W/L)/(W/L) = 1.5%' },
        { label: 'Threshold Mismatch', value: 'ΔVt = 2.5 mV' },
        { label: 'Initial Overdrive & Gain', value: 'VOV = 0.30 V, Ad = 100 V/V' },
        { label: 'Target RMS Spec', value: 'VOS(rms) ≤ 3.5 mV' },
      ],
      deliverables: [
        'Individual offset terms `VOS1` (`ΔRD`), `VOS2` (`ΔW/L`), and `VOS3` (`ΔVt`) at `VOV = 0.30 V`.',
        'Worst-case `VOS`, statistical `VOS(rms)`, and resulting DC output error `VOD = Ad · VOS(rms)`.',
        'Maximum allowable overdrive `VOV(max)` to meet `VOS(rms) ≤ 3.5 mV`.',
      ],
      hint: 'Compute `VOS1 = (VOV/2)(ΔRD/RD)` and `VOS2 = (VOV/2)(Δ(W/L)/(W/L))`, then combine with `ΔVt` via RMS `√(VOS1² + VOS2² + ΔVt²)`.',
      steps: [
        {
          heading: '1. Evaluate All Three MOS Offset Components at VOV = 0.30 V',
          formula: 'VOV/2 = 150 mV  ⇒  VOS1 = 150 × 0.02 = 3.00 mV  |  VOS2 = 150 × 0.015 = 2.25 mV  |  VOS3 = ΔVt = 2.50 mV',
          note: 'Notice that at `VOV = 0.30 V`, resistor mismatch (`3.0 mV`) actually exceeds threshold mismatch (`2.5 mV`).',
        },
        {
          heading: '2. Compute Worst-Case, RMS Offset & Amplified Output Error',
          formula: 'VOS(worst) = 7.75 mV  |  VOS(rms) = √(3.00² + 2.25² + 2.50²) = √20.31 = 4.51 mV  ⇒  VOD(rms) = 100 × 4.51 mV = 0.451 V',
          note: '`4.51 mV` exceeds the `3.5 mV` RMS target, so we must lower `VOV` (by widening `W/L` at the same `ISS`).',
        },
        {
          heading: '3. Solve for Maximum Overdrive VOV to Hit VOS(rms) ≤ 3.5 mV',
          formula: '[(VOV/2)²·(0.02² + 0.015²)] + 2.5² ≤ 3.5²  ⇒  (VOV/2)²·(0.000625) ≤ 6.0  ⇒  VOV/2 ≤ 98.0 mV  ⇒  VOV ≤ 0.196 V',
          note: 'Lowering `VOV` from `0.30 V` to `0.18 V` cuts `VOS(rms)` to `3.36 mV`—meeting spec without changing process tolerances!',
        },
      ],
      finalDesign:
        'At `VOV = 0.30 V`, `VOS(rms) = 4.51 mV` (`VOD = 0.45 V`). Reducing overdrive to `VOV ≤ 0.19 V` meets `VOS(rms) ≤ 3.5 mV` cleanly.',
    },
    {
      id: 'dp-112-2',
      level: 'Exam / Lab Design',
      title: 'BJT Bias-Current Compensation & Total Worst-Case DC Error Analysis',
      scenario:
        'A precision BJT differential amplifier (`IEE = 0.4 mA`, nominal `β = 100` with `Δβ / β = 15%`, `VT = 25 mV`, `Ad = 250 V/V`) has `ΔRC / RC = 1%` and `ΔIS / IS = 2%`. A transducer with `RS1 = 50 kΩ` connects to the `+` base while the `−` base was originally wired directly to ground (`RS2 = 0 Ω`). Compute the total worst-case input offset and DC output voltage **before** and **after** inserting a matching compensation resistor `RS2 = 50 kΩ` at the `−` base.',
      specs: [
        { label: 'BJT Bias & Beta', value: 'IEE = 0.4 mA (IC ≈ 0.2 mA), β = 100, Δβ/β = 15%' },
        { label: 'Internal Mismatches', value: 'ΔRC/RC = 1%, ΔIS/IS = 2%, VT = 25 mV' },
        { label: 'Source & Gain', value: 'RS1 = 50 kΩ, Ad = 250 V/V (±5 V rails)' },
        { label: 'Comparison', value: 'Unmatched (RS2 = 0) vs. Matched (RS2 = 50 kΩ)' },
      ],
      deliverables: [
        'Internal mismatch offset `VOS(int)`, input bias current `IB`, and input offset current `IOS`.',
        'Total input error and output DC shift `VOD` when `RS2 = 0 Ω` (unmatched).',
        'Total input error and output DC shift `VOD` after adding `RS2 = 50 kΩ` (matched).',
      ],
      hint: 'Find `IB ≈ (IEE/2) / β` and `IOS = IB·(Δβ/β)`. Compare `IB·RS1` (unmatched) against `IOS·RS1` (matched)!',
      steps: [
        {
          heading: '1. Find Internal VOS, Input Bias Current IB & Offset Current IOS',
          formula: 'VOS(int) = 25 mV·(0.01 + 0.02) = 0.75 mV  |  IB ≈ 200 µA / 100 = 2.0 µA  |  IOS = 2.0 µA × 0.15 = 0.30 µA',
          note: 'Notice how tiny the BJT internal mismatch offset is (`0.75 mV`) compared to potential bias-current drops!',
        },
        {
          heading: '2. Unmatched Case (RS1 = 50 kΩ, RS2 = 0 Ω)',
          formula: 'ΔV(bias) = IB·RS1 = (2.0 µA)(50 kΩ) = 100.0 mV  ⇒  VOS(tot) = 100.75 mV  ⇒  VOD = 250 × 0.10075 = 25.2 V (RAIL CLIPPED!)',
          note: 'The unmatched `50 kΩ` base resistor turns a tiny `2 µA` base current into a massive `100 mV` error—completely saturating the amplifier!',
        },
        {
          heading: '3. Matched Compensation Case (Add RS2 = 50 kΩ)',
          formula: 'ΔV(bias) = IOS·RS = (0.30 µA)(50 kΩ) = 15.0 mV  ⇒  VOS(tot) = 15.75 mV  ⇒  VOD = 250 × 0.01575 = 3.94 V (Inside ±5 V!)',
          note: 'Matching `RS2 = RS1 = 50 kΩ` slashes the bias-current error by `6.7×` (`100 mV → 15 mV`) and pulls the output back off the supply rail! (For even lower error with `50 kΩ` sources, use a higher-`β` super-beta BJT or MOS/JFET input pair.)',
        },
      ],
      finalDesign:
        'Adding a matching `RS2 = 50 kΩ` resistor cuts total input error from `100.75 mV` (hard rail clip) down to `15.75 mV` (`VOD = 3.94 V`, inside ±5 V).',
    },
  ],
  '2.1': [
    {
      id: 'dp-21-1',
      level: 'Standard Design',
      title: 'Find SCTC Poles (fP1, fP2, fP3) & fL of a CS MOSFET Amplifier',
      scenario:
        'A Common-Source MOSFET amplifier (`gm = 2 mA/V`, `ro ≈ ∞`) has `Rsig = 100 kΩ`, `RG = 4.7 MΩ`, `RD = 10 kΩ`, `RL = 10 kΩ`, `RS = 2 kΩ`, with capacitors `CC1 = 0.01 µF`, `CC2 = 0.5 µF`, and `CS = 10 µF`. Determine each pole frequency and estimate the lower `-3 dB` frequency `fL`.',
      specs: [
        { label: 'Source / Gate (Rsig, RG)', value: '100 kΩ / 4.7 MΩ' },
        { label: 'Drain / Load (RD, RL)', value: '10 kΩ / 10 kΩ' },
        { label: 'Source Degeneration (RS, gm)', value: '2.0 kΩ, gm = 2 mA/V' },
        { label: 'Capacitors (CC1, CC2, CS)', value: '0.01 µF, 0.5 µF, 10 µF' },
      ],
      deliverables: [
        'Thévenin resistance `RTh1, RTh2, RTh3` seen by `CC1`, `CC2`, and `CS`.',
        'Individual pole frequencies `fP1`, `fP2`, `fP3`, and bypass zero `fZ`.',
        'Estimated lower `-3 dB` cutoff frequency `fL` via SCTC.',
      ],
      hint: 'Find each capacitor’s resistance while shorting the other two capacitors and setting `vs = 0`. Remember `1/gm = 500 Ω` appears in parallel with `RS` for `CS`.',
      steps: [
        {
          heading: '1. Input Coupling Pole fP1 (CC1)',
          formula: 'RTh1 = Rsig + RG = 100 kΩ + 4.7 MΩ = 4.8 MΩ   ⇒   fP1 = 1 / (2π · 4.8 MΩ · 0.01 µF) = 3.32 Hz',
          note: 'Because the MOSFET gate draws zero signal current, `RG` sets the input resistance directly.',
        },
        {
          heading: '2. Output Coupling Pole fP2 (CC2)',
          formula: 'RTh2 = RD + RL = 10 kΩ + 10 kΩ = 20 kΩ   ⇒   fP2 = 1 / (2π · 20 kΩ · 0.5 µF) = 15.9 Hz',
          note: 'With `vs = 0`, `vgs = 0` so `gm·vgs = 0` (open circuit), leaving `RD` in series with `RL`.',
        },
        {
          heading: '3. Source Bypass Pole fP3, Zero fZ, and Overall fL',
          formula: 'RTh3 = RS ∥ (1/gm) = 2 kΩ ∥ 500 Ω = 400 Ω  ⇒  fP3 = 39.8 Hz  (fZ = 7.96 Hz)  ⇒  fL(SCTC) = 3.32 + 15.9 + 39.8 = 59.0 Hz',
          note: 'Notice that `CS` dominates `fL` (`fP3 = 39.8 Hz`) even though `CS = 10 µF` is `20×` larger than `CC2` and `1000×` larger than `CC1`!',
        },
      ],
      finalDesign:
        '`fP1 = 3.32 Hz`, `fP2 = 15.9 Hz`, `fP3 = 39.8 Hz` (dominant), `fZ = 7.96 Hz`, giving SCTC estimate `fL ≈ 59.0 Hz` (`43.0 Hz` RSS).',
    },
    {
      id: 'dp-21-2',
      level: 'Exam / Lab Design',
      title: 'Size CC1, CC2, and CE for Target fL = 100 Hz in a CE BJT Amplifier',
      scenario:
        'Design the three external capacitors (`CC1, CC2, CE`) for a Common-Emitter BJT stage (`Rsig = 1 kΩ`, `RB = R1 ∥ R2 = 20 kΩ`, `rπ = 2.5 kΩ`, `β = 100`, `RC = 5 kΩ`, `RL = 5 kΩ`, `RE = 1 kΩ`, `ro ≈ ∞`) to ensure `fL ≤ 100 Hz`.',
      specs: [
        { label: 'Input Network (Rsig, RB, rπ)', value: '1 kΩ, 20 kΩ, 2.5 kΩ (β = 100)' },
        { label: 'Output Network (RC, RL)', value: '5 kΩ / 5 kΩ' },
        { label: 'Emitter Resistor RE', value: '1.0 kΩ' },
        { label: 'Target Cutoff fL', value: '≤ 100 Hz (80 / 10 / 10 Hz split)' },
      ],
      deliverables: [
        'Thévenin resistances `RTh1, RTh2, RTh3` for the three capacitors.',
        'Minimum capacitor values `CC1, CC2, CE` using the `80% / 10% / 10%` pole budget.',
        'Standard commercial capacitor selections.',
      ],
      hint: 'Allocate `fP3 = 80 Hz` to the dominant bypass capacitor `CE`, and `fP1 = fP2 = 10 Hz` to `CC1` and `CC2`. Use `re = rπ / (β + 1)`.',
      steps: [
        {
          heading: '1. Size Input Capacitor CC1 (fP1 = 10 Hz)',
          formula: 'Ri = RB ∥ rπ = 20 kΩ ∥ 2.5 kΩ = 2.22 kΩ  ⇒  RTh1 = 1 + 2.22 = 3.22 kΩ  ⇒  CC1 = 1 / (2π · 3.22 kΩ · 10 Hz) = 4.94 µF',
          note: 'Select standard `CC1 = 10 µF` (gives `fP1 = 4.9 Hz`).',
        },
        {
          heading: '2. Size Output Capacitor CC2 (fP2 = 10 Hz)',
          formula: 'RTh2 = RC + RL = 5 kΩ + 5 kΩ = 10 kΩ   ⇒   CC2 = 1 / (2π · 10 kΩ · 10 Hz) = 1.59 µF',
          note: 'Select standard `CC2 = 2.2 µF` (gives `fP2 = 7.2 Hz`).',
        },
        {
          heading: '3. Size Emitter Bypass Capacitor CE (fP3 = 80 Hz)',
          formula: "R'B = 1 kΩ ∥ 20 kΩ = 952 Ω  ⇒  Rup = 24.8 Ω + 952/101 = 34.2 Ω  ⇒  RTh3 = 1 kΩ ∥ 34.2 Ω = 33.1 Ω  ⇒  CE = 60.1 µF",
          note: 'Because `RTh3 = 33.1 Ω` is tiny, `CE` must be large: select standard `CE = 68 µF` (`fP3 = 70.7 Hz`) or `100 µF` (`fP3 = 48.1 Hz`).',
        },
      ],
      finalDesign:
        'Select `CC1 = 10 µF`, `CC2 = 2.2 µF`, and `CE = 68 µF` (or `100 µF`), giving `fL(SCTC) = 4.9 + 7.2 + 70.7 = 82.8 Hz ≤ 100 Hz`.',
    },
  ],
  '2.2': [
    {
      id: 'dp-22-1',
      level: 'Standard Design',
      title: 'Compute MOSFET High-Frequency Hybrid-π Capacitances, fT & Miller CM,in',
      scenario:
        'An n-channel MOSFET operating in saturation at `ID = 0.5 mA` (`Vov = 0.25 V`) has `W = 20 µm`, `L = 0.5 µm`, `Lov = 0.05 µm`, `Cox = 6 fF/µm²`, and drain-body capacitance `Cdb = 40 fF` (with `Csb` shorted). It is used in a CS stage with `Rsig = 5 kΩ` and effective load `R\'L = RD ∥ RL = 10 kΩ`. Find `Cgs`, `Cgd`, `gm`, `fT`, Miller input capacitance `CM,in`, and OCTC upper cutoff `fH`.',
      specs: [
        { label: 'Geometry (W, L, Lov)', value: '20 µm, 0.5 µm, 0.05 µm' },
        { label: 'Oxide Cap & Cdb', value: 'Cox = 6 fF/µm², Cdb = 40 fF' },
        { label: 'Bias (ID, Vov)', value: '0.5 mA, 0.25 V' },
        { label: 'Circuit (Rsig, R\'L)', value: '5 kΩ / 10 kΩ' },
      ],
      deliverables: [
        'Physical overlap & channel capacitances `Cgs` and `Cgd`.',
        'Transconductance `gm` and transition frequency `fT`.',
        'Miller input capacitance `CM,in` and OCTC upper `-3 dB` frequency `fH`.',
      ],
      hint: 'In saturation, `Cgs = (2/3)·W·L·Cox + W·Lov·Cox`, `Cgd = W·Lov·Cox`, and `gm = 2·ID / Vov`.',
      steps: [
        {
          heading: '1. Physical Capacitances Cgs and Cgd',
          formula: 'WL·Cox = (20)(0.5)(6) = 60 fF  ·  Cov = W·Lov·Cox = (20)(0.05)(6) = 6 fF  ⇒  Cgs = (2/3)(60) + 6 = 46 fF,  Cgd = 6 fF',
          note: 'Notice that `Cgs` (`46 fF`) is nearly `8×` larger than overlap capacitance `Cgd` (`6 fF`).',
        },
        {
          heading: '2. Transconductance gm and Transition Frequency fT',
          formula: 'gm = 2·ID / Vov = 2(0.5 mA) / 0.25 V = 4.0 mA/V   ⇒   fT = gm / [2π·(Cgs + Cgd)] = 4 mA/V / [2π·52 fF] = 12.24 GHz',
          note: 'Sub-micron CMOS achieves multi-GHz intrinsic `fT` due to femtofarad-scale gate capacitances.',
        },
        {
          heading: '3. Miller Multiplication & OCTC Bandwidth fH',
          formula: 'kv = gm·R\'L = 40  ⇒  CM,in = 6 fF·(1 + 40) = 246 fF  ⇒  Στi = 5 kΩ·(46 + 246 fF) + 10 kΩ·(6 + 40 fF) = 1.46 + 0.46 = 1.92 ns  ⇒  fH = 82.9 MHz',
          note: 'Miller magnification turns tiny `6 fF` into `246 fF`—more than `5×` larger than `Cgs`!',
        },
      ],
      finalDesign:
        '`Cgs = 46 fF`, `Cgd = 6 fF`, `gm = 4.0 mA/V`, `fT = 12.24 GHz`, `CM,in = 246 fF`, and OCTC bandwidth `fH = 82.9 MHz`.',
    },
    {
      id: 'dp-22-2',
      level: 'Exam / Lab Design',
      title: 'Extract BJT Hybrid-π (Cπ, Cµ, rx, fT, fβ) & Estimate fH via OCTC',
      scenario:
        'An NPN BJT biased at `IC = 2.0 mA` (`VT = 26 mV`, `β0 = 120`, `rx = 40 Ω`, `ro ≈ ∞`) has base transit time `τF = 20 ps`, emitter-base depletion `Cje = 1.5 pF`, and collector-base capacitance `Cµ = 0.8 pF`. If it is driven by `Rsig = 600 Ω` into `R\'L = RC ∥ RL = 2.6 kΩ`, determine `gm`, `rπ`, `Cπ`, `fT`, `fβ`, and OCTC cutoff `fH`.',
      specs: [
        { label: 'Bias & Beta (IC, β0, rx)', value: '2.0 mA, β0 = 120, rx = 40 Ω' },
        { label: 'Transit & Depletion (τF, Cje, Cµ)', value: '20 ps, 1.5 pF, 0.8 pF' },
        { label: 'Source & Load (Rsig, R\'L)', value: '600 Ω / 2.6 kΩ' },
        { label: 'Thermal Voltage VT', value: '26 mV' },
      ],
      deliverables: [
        'Small-signal `gm`, `rπ`, diffusion capacitance `Cde`, and total `Cπ`.',
        'Transition frequency `fT` and beta cutoff `fβ`.',
        'Open-circuit time constants `τπ`, `τµ`, and upper `-3 dB` frequency `fH`.',
      ],
      hint: 'Compute `gm = IC / VT`, then `Cde = τF·gm`. For OCTC, remember `R\'sig0 = (Rsig + rx) ∥ rπ`.',
      steps: [
        {
          heading: '1. Find gm, rπ, Diffusion Cde, and Total Cπ',
          formula: 'gm = 2 mA / 26 mV = 76.9 mA/V  ·  rπ = 120 / 76.9 m = 1.56 kΩ  ·  Cde = 20 ps × 76.9 mS = 1.54 pF  ⇒  Cπ = 1.54 + 1.50 = 3.04 pF',
          note: 'At `IC = 2 mA`, base diffusion charge (`1.54 pF`) slightly exceeds junction depletion (`1.50 pF`).',
        },
        {
          heading: '2. Transition Frequency fT and Beta Cutoff fβ',
          formula: 'fT = 76.9 mA/V / [2π·(3.04 + 0.80) pF] = 3.19 GHz   |   fβ = 3.19 GHz / 120 = 26.6 MHz',
          note: 'Short-circuit current gain `|β(jω)|` drops from `120` down to `1` at `3.19 GHz`.',
        },
        {
          heading: '3. OCTC Time Constants & Upper Cutoff fH',
          formula: 'Rin0 = (600 + 40) ∥ 1560 = 454 Ω  ·  gm·R\'L = 200  ⇒  Rµ0 = 454·(201) + 2600 = 93.85 kΩ  ⇒  Στ = 454(3.04p) + 93.85k(0.8p) = 1.38 + 75.08 = 76.46 ns  ⇒  fH = 2.08 MHz',
          note: 'Even though `Cµ = 0.8 pF` is tiny, Miller factor `201×` makes `τµ` account for `98%` of total delay!',
        },
      ],
      finalDesign:
        '`gm = 76.9 mA/V`, `rπ = 1.56 kΩ`, `Cπ = 3.04 pF`, `fT = 3.19 GHz`, `fβ = 26.6 MHz`, and OCTC upper cutoff `fH = 2.08 MHz`.',
    },
  ],
  '2.3': [
    {
      id: 'dp-23-1',
      level: 'Standard Design',
      title: 'Compare Miller vs OCTC Upper Cutoff fH of a Common-Emitter Amplifier',
      scenario:
        'A CE BJT amplifier has `Rsig = 1.0 kΩ`, `RB = R1 ∥ R2 = 10 kΩ`, `rx = 50 Ω`, `gm = 40 mA/V`, `rπ = 2.5 kΩ` (`β0 = 100`), `Cπ = 10 pF`, `Cµ = 1.5 pF`, and effective load `R\'L = RC ∥ RL = 2.5 kΩ` (`ro ≈ ∞`). Calculate midband gain `AM`, dominant Miller cutoff `fH(Miller)`, exact quadratic poles `fP1, fP2`, RHP zero `fZ`, and OCTC bandwidth `fH(OCTC)`.',
      specs: [
        { label: 'Input Network (Rsig, RB, rx)', value: '1.0 kΩ, 10 kΩ, 50 Ω' },
        { label: 'BJT Midband (gm, rπ, β0)', value: '40 mA/V, 2.5 kΩ, 100' },
        { label: 'Internal Caps (Cπ, Cµ)', value: '10 pF, 1.5 pF' },
        { label: 'Effective Load R\'L', value: '2.5 kΩ' },
      ],
      deliverables: [
        'Input Thévenin resistance `Rin0` and midband voltage gain `AM` (V/V and dB).',
        'Miller input capacitance `CM,in` and single-pole `fH(Miller)`.',
        'OCTC `fH(OCTC)`, second pole `fP2`, and RHP zero `fZ`.',
      ],
      hint: 'First collapse `Rsig ∥ RB` and add `rx` to get `R\'sig`, then compute `Rin0 = R\'sig ∥ rπ`. For OCTC, remember `Rµ0 = Rin0·(1 + gm·R\'L) + R\'L`.',
      steps: [
        {
          heading: '1. Midband Input Resistance Rin0 & Overall Gain AM',
          formula: "R'sig = (1 kΩ ∥ 10 kΩ) + 50 Ω = 909 + 50 = 959 Ω  ·  Rin0 = 959 ∥ 2500 = 693 Ω  ⇒  AM = −(0.909)·(2500/3459)·(40 mA/V·2.5 kΩ) = −65.7 V/V (36.4 dB)",
          note: 'The stage gain from internal base `B\'` to collector `C` is `gm·R\'L = 100`.',
        },
        {
          heading: '2. Miller Approximation fH(Miller)',
          formula: 'CM,in = 1.5 pF·(1 + 100) = 151.5 pF  ⇒  Cin = 10 + 151.5 = 161.5 pF  ⇒  fH(Miller) = 1 / (2π · 693 Ω · 161.5 pF) = 1.42 MHz',
          note: 'Miller magnification raises `1.5 pF` to `151.5 pF`, setting the single-pole corner at `1.42 MHz`.',
        },
        {
          heading: '3. OCTC Cutoff fH(OCTC), Second Pole fP2 & Zero fZ',
          formula: 'b1 = 693(161.5 p) + 2500(1.5 p) = 111.9 + 3.75 = 115.7 ns  ⇒  fH(OCTC) = 1.38 MHz  |  fP2 ≈ b1/(2π·b2) = 708 MHz,  fZ = 4.24 GHz',
          note: 'Because `fP2 = 708 MHz ≫ fP1`, pole splitting is extreme and `fH(OCTC) = 1.38 MHz` matches the exact `-3 dB` bandwidth (`1.38 MHz`).',
        },
      ],
      finalDesign:
        '`AM = −65.7 V/V` (`36.4 dB`), `Rin0 = 693 Ω`, `CM,in = 151.5 pF`, `fH(Miller) = 1.42 MHz`, `fH(OCTC) = 1.38 MHz`, `fP2 = 708 MHz`, `fZ = 4.24 GHz`.',
    },
    {
      id: 'dp-23-2',
      level: 'Exam / Lab Design',
      title: 'Redesign CE Bias & Source Resistance to Achieve fH ≥ 10 MHz',
      scenario:
        'A CE amplifier (`Cπ = 4 pF`, `Cµ = 1 pF`, `rx = 20 Ω`, `β0 = 100`, `R\'L = 2 kΩ`) driven by `Rsig = 1 kΩ` and biased with `IC = 1 mA` (`gm = 38.5 mA/V`, `rπ = 2.6 kΩ`, `RB ≫ Rsig`) currently has `fH ≈ 2.68 MHz`. Determine the maximum allowed source resistance `Rsig(max)` (keeping `IC = 1 mA`, `R\'L = 2 kΩ`) or minimum reduction in `R\'L` needed to reach `fH = 10 MHz`.',
      specs: [
        { label: 'BJT Parameters (gm, rπ, rx)', value: '38.5 mA/V, 2.6 kΩ, 20 Ω' },
        { label: 'Internal Caps (Cπ, Cµ)', value: '4 pF, 1 pF' },
        { label: 'Original Rsig / R\'L', value: '1.0 kΩ / 2.0 kΩ (fH = 2.68 MHz)' },
        { label: 'Target Bandwidth fH', value: '≥ 10 MHz' },
      ],
      deliverables: [
        'Total permissible OCTC time constant `b1(max)` for `fH = 10 MHz`.',
        'Required input resistance `Rin0(max)` and maximum source resistance `Rsig(max)` (Option A).',
        'Alternative required `R\'L` if `Rsig` stays `1 kΩ` (Option B), and resulting gain trade-off.',
      ],
      hint: 'Set `b1(max) = 1 / (2π · 10 MHz) = 15.92 ns`, then solve `b1 = Rin0·[Cπ + Cµ(1 + gm·R\'L)] + R\'L·Cµ` for `Rin0` (Option A) or `R\'L` (Option B).',
      steps: [
        {
          heading: '1. Compute Target OCTC Sum b1(max)',
          formula: 'b1(max) = 1 / (2π · 10 MHz) = 15.92 ns   (vs. baseline b1 = 59.4 ns)',
          note: 'Bandwidth must widen by `3.73×`, so total OCTC delay `b1` must drop from `59.4 ns` to `15.92 ns`.',
        },
        {
          heading: '2. Option A: Solve for Maximum Source Resistance Rsig(max)',
          formula: 'Cin = 4 + 1·(1 + 77) = 82 pF  ·  15.92 ns = Rin0(82 pF) + 2 ns  ⇒  Rin0 ≤ 169.8 Ω  ⇒  R\'sig ≤ 181.7 Ω  ⇒  Rsig(max) = 161.7 Ω',
          note: 'Preceding the CE stage with an Emitter Follower (CC buffer, `Ro ≈ 50–100 Ω`) easily lowers effective `Rsig` below `162 Ω` without sacrificing stage gain!',
        },
        {
          heading: '3. Option B: Solve for Reduced Load R\'L (Gain-Bandwidth Tradeoff)',
          formula: 'Rin0 = 729 Ω  ⇒  15.92 ns = 729·[4p + 1p(1 + 38.5m·R\'L)] + R\'L·(1p)  ⇒  29.07p·R\'L + 2.92 ns = 15.92 ns  ⇒  R\'L ≤ 447 Ω',
          note: 'Cutting `R\'L` from `2 kΩ` to `447 Ω` achieves `10 MHz`, but drops stage gain `|AM|` from `55.3` down to `12.4` (constant GBW tradeoff).',
        },
      ],
      finalDesign:
        'To reach `fH = 10 MHz`: either buffer the input so `Rsig ≤ 161.7 Ω` (preserving full gain), or lower `R\'L` from `2 kΩ` to `447 Ω` (`−13 dB` gain loss).',
    },
  ],
  '2.4': [
    {
      id: 'dp-24-1',
      level: 'Standard Design',
      title: 'Compute Midband Gain & OCTC Upper Cutoff fH of an Emitter Follower (CC)',
      scenario:
        'An Emitter Follower BJT buffer biased at `IC = 2.0 mA` (`VT = 26 mV`, `β0 = 100`, `rx = 30 Ω`, `ro ≈ ∞`) has `Cπ = 8.0 pF`, `Cµ = 1.5 pF`, source resistance `Rsig = 1.0 kΩ`, bias `RB = R1 ∥ R2 = 15 kΩ`, and effective emitter load `R\'L = RE ∥ RL = 1.0 kΩ`. Find midband gain `AM`, OCTC resistances `Rµ0` and `Rπ0`, upper `-3 dB` frequency `fH(OCTC)`, and LHP zero `fZ`.',
      specs: [
        { label: 'Source & Bias (Rsig, RB, rx)', value: '1.0 kΩ, 15 kΩ, 30 Ω' },
        { label: 'BJT Bias (IC, β0)', value: '2.0 mA (gm = 76.9 mA/V, rπ = 1.30 kΩ), 100' },
        { label: 'Internal Caps (Cπ, Cµ)', value: '8.0 pF, 1.5 pF' },
        { label: 'Emitter Load R\'L', value: '1.0 kΩ' },
      ],
      deliverables: [
        'Input resistance `Rib` and overall midband follower gain `AM`.',
        'OCTC resistances `Rµ0` and `Rπ0`, and time constants `τµ0, τπ0`.',
        'Upper cutoff frequency `fH(OCTC)` and left-half-plane zero `fZ`.',
      ],
      hint: 'Use `Rµ0 = R\'sig ∥ [rπ + (β0 + 1)·R\'L]` and `Rπ0 = [rπ · (R\'sig + R\'L)] / [rπ + R\'sig + (β0 + 1)·R\'L]`.',
      steps: [
        {
          heading: '1. Input Resistance Rib & Midband Gain AM',
          formula: "R'sig = (1 kΩ ∥ 15 kΩ) + 30 = 967.5 Ω  ·  Rib = 1.3 kΩ + 101(1 kΩ) = 102.3 kΩ  ⇒  AM = (15/16) · (101k / 103.27k) = +0.917 V/V",
          note: 'Notice high input resistance (`Rib = 102.3 kΩ`) prevents significant loading loss from `Rsig = 1 kΩ`.',
        },
        {
          heading: '2. OCTC Resistances Rµ0 and Rπ0',
          formula: 'Rµ0 = 967.5 ∥ 102.3 kΩ = 958.4 Ω  ⇒  τµ0 = 958.4(1.5 pF) = 1.44 ns   |   Rπ0 = [1.3 kΩ·(1967.5)] / 103.27 kΩ = 24.77 Ω  ⇒  τπ0 = 24.77(8.0 pF) = 0.20 ns',
          note: '`Cπ` sees only `24.8 Ω` due to emitter bootstrapping, so `τπ0` is just `0.20 ns`!',
        },
        {
          heading: '3. Upper Cutoff fH(OCTC) & LHP Zero fZ',
          formula: 'Στ = 1.44 + 0.20 = 1.64 ns  ⇒  fH(OCTC) = 1 / (2π · 1.64 ns) = 97.1 MHz   |   fZ = 1 / (2π · 12.87 Ω · 8.0 pF) = 1.55 GHz',
          note: 'An identical BJT in CE configuration with `R\'L = 1 kΩ` would have `fH ≈ 1.4 MHz`—nearly `70×` slower!',
        },
      ],
      finalDesign:
        '`AM = +0.917 V/V`, `Rµ0 = 958 Ω`, `Rπ0 = 24.8 Ω`, `fH(OCTC) = 97.1 MHz` (dominated by `Cµ`), and LHP zero `fZ = 1.55 GHz`.',
    },
    {
      id: 'dp-24-2',
      level: 'Exam / Lab Design',
      title: 'Determine Maximum Source Resistance Rsig for a 50 MHz Emitter Follower',
      scenario:
        'A wideband instrumentation buffer uses an Emitter Follower (`IC = 1 mA`, `gm = 38.5 mA/V`, `β0 = 120`, `rπ = 3.12 kΩ`, `rx = 20 Ω`, `Cπ = 4 pF`, `Cµ = 1.2 pF`, `RB ≫ Rsig`) driving a `R\'L = 500 Ω` coaxial termination. Find the maximum permissible `Rsig` so that the upper `-3 dB` cutoff meets `fH ≥ 50 MHz`.',
      specs: [
        { label: 'BJT Midband (gm, rπ, β0, rx)', value: '38.5 mA/V, 3.12 kΩ, 120, 20 Ω' },
        { label: 'Internal Caps (Cπ, Cµ)', value: '4.0 pF, 1.2 pF' },
        { label: 'Coaxial Load R\'L', value: '500 Ω' },
        { label: 'Target Bandwidth fH', value: '≥ 50 MHz (Στ ≤ 3.18 ns)' },
      ],
      deliverables: [
        'Total allowed OCTC delay `Στ(max)` and base input resistance `Rib`.',
        'Expression for `Στ` as a function of `R\'sig = Rsig + rx`.',
        'Maximum allowed source resistance `Rsig(max)`.',
      ],
      hint: 'Write `Rµ0 ≈ R\'sig` (or exact `R\'sig ∥ Rib`) and `Rπ0 ≈ (R\'sig + R\'L) / (1 + gm·R\'L)` and solve `Rµ0·Cµ + Rπ0·Cπ ≤ 3.183 ns`.',
      steps: [
        {
          heading: '1. Allowed Time-Constant Budget Στ(max)',
          formula: 'Στ(max) = 1 / (2π · 50 MHz) = 3.183 ns   |   Rib = 3.12 kΩ + 121(500 Ω) = 63.62 kΩ',
          note: 'Because `Rib = 63.6 kΩ ≫ R\'sig`, `Rµ0 ≈ R\'sig` is an excellent starting approximation.',
        },
        {
          heading: '2. Express Στ in Terms of R\'sig',
          formula: "Rπ0 ≈ [R'sig + 500] / (1 + 19.25) = 0.0494·R'sig + 24.7 Ω  ⇒  Στ ≈ R'sig·(1.2 pF + 0.0494·4 pF) + 24.7(4 pF) = 1.398p·R'sig + 0.099 ns",
          note: 'Notice that `Cπ` contributes an effective input cap of only `0.20 pF` plus `0.10 ns` offset!',
        },
        {
          heading: '3. Solve for Maximum Rsig(max)',
          formula: "1.398 pF · R'sig ≤ 3.084 ns  ⇒  R'sig(max) = 2.206 kΩ  (exact with Rib parallel: 2.28 kΩ)  ⇒  Rsig(max) = 2.26 kΩ",
          note: 'Even driven from a `2.2 kΩ` source, the Emitter Follower easily achieves `50 MHz` bandwidth.',
        },
      ],
      finalDesign:
        '`Στ(max) = 3.18 ns`, `Rib = 63.6 kΩ`, yielding maximum source resistance `Rsig(max) ≈ 2.26 kΩ` to maintain `fH ≥ 50 MHz`.',
    },
  ],
  '2.5': [
    {
      id: 'dp-25-1',
      level: 'Standard Design',
      title: 'Compute Miller vs OCTC vs Exact Poles of a CS MOSFET Amplifier',
      scenario:
        'A Common-Source MOSFET amplifier (`gm = 4.0 mA/V`, `ro ≈ ∞`) with `Rsig = 10 kΩ`, `RG = 4.7 MΩ`, `RD = 10 kΩ`, and `RL = 10 kΩ` has internal capacitances `Cgs = 2.0 pF`, `Cgd = 0.5 pF`, and `Cdb = 1.0 pF`. Find midband gain `AM`, Miller cutoff `fH(Miller)`, all three OCTC terms (`τgs0, τgd0, τdb0`), `fH(OCTC)`, second pole `fP2`, and RHP zero `fZ`.',
      specs: [
        { label: 'Input Network (Rsig, RG)', value: '10 kΩ / 4.7 MΩ' },
        { label: 'Drain & Load (RD, RL, gm)', value: '10 kΩ, 10 kΩ, gm = 4.0 mA/V' },
        { label: 'MOSFET Caps (Cgs, Cgd, Cdb)', value: '2.0 pF, 0.5 pF, 1.0 pF' },
        { label: 'Midband Output Resistance ro', value: '∞ (idealized)' },
      ],
      deliverables: [
        'Effective resistance `R\'sig`, effective load `R\'L`, and midband gain `AM`.',
        'Miller input capacitance `CM,in` and single-pole `fH(Miller)`.',
        'OCTC delay sum `b1`, `fH(OCTC)`, second pole `fP2`, and RHP zero `fZ`.',
      ],
      hint: 'Compute `R\'L = RD ∥ RL = 5 kΩ` and `R\'sig = Rsig ∥ RG ≈ 10 kΩ`. Remember `Cdb` contributes `R\'L·Cdb` in OCTC!',
      steps: [
        {
          heading: '1. Midband Parameters & Gain AM',
          formula: "R'sig = 10 kΩ ∥ 4.7 MΩ = 9.98 kΩ  ·  R'L = 10 kΩ ∥ 10 kΩ = 5.0 kΩ  ⇒  AM = −(0.998)·(4 mA/V · 5 kΩ) = −19.96 V/V (26.0 dB)",
          note: 'Because `RG = 4.7 MΩ ≫ Rsig`, `99.8%` of `vs` reaches the gate.',
        },
        {
          heading: '2. Miller Input Capacitance CM,in & fH(Miller)',
          formula: 'CM,in = 0.5 pF·(1 + 20) = 10.5 pF  ⇒  Cin = 2.0 + 10.5 = 12.5 pF  ⇒  fH(Miller) = 1 / (2π · 9.98 kΩ · 12.5 pF) = 1.28 MHz',
          note: 'Miller magnification turns `0.5 pF` into `10.5 pF`, over `5×` larger than `Cgs`.',
        },
        {
          heading: '3. Exact OCTC Delays, fH(OCTC), fP2 & fZ',
          formula: 'τgs0 = 19.96 ns  ·  τgd0 = [9.98k·(21) + 5k]·0.5p = 107.3 ns  ·  τdb0 = 5.0 ns  ⇒  b1 = 132.3 ns  ⇒  fH(OCTC) = 1.20 MHz,  fP2 = 41.7 MHz,  fZ = 1.27 GHz',
          note: 'Notice that `τgd0` (`107.3 ns`) accounts for `81%` of total delay `b1`, so `fH(OCTC) = 1.20 MHz` closely matches `fH(Miller) = 1.28 MHz`.',
        },
      ],
      finalDesign:
        '`AM = −19.96 V/V` (`26.0 dB`), `CM,in = 10.5 pF`, `fH(Miller) = 1.28 MHz`, `b1 = 132.3 ns`, `fH(OCTC) = 1.20 MHz`, `fP2 = 41.7 MHz`, `fZ = 1.27 GHz`.',
    },
    {
      id: 'dp-25-2',
      level: 'Exam / Lab Design',
      title: 'When Output Drain Capacitance Cdb Limits CS Bandwidth (Low-Rsig Case)',
      scenario:
        'A wideband CS MOSFET video stage (`gm = 10 mA/V`, `Cgs = 1.5 pF`, `Cgd = 0.25 pF`, `Cdb = 1.5 pF`, `CL(load) = 2.0 pF`) is driven by a `50 Ω` coaxial cable (`Rsig = 50 Ω`, `RG = 1 MΩ`) into `R\'L = 2.0 kΩ`. Compare `fH(Miller)` against `fH(OCTC)` and explain why Miller alone fails badly here.',
      specs: [
        { label: 'Low Source Rsig / RG', value: '50 Ω / 1.0 MΩ' },
        { label: 'MOSFET (gm, Cgs, Cgd)', value: '10 mA/V, 1.5 pF, 0.25 pF' },
        { label: 'Output Caps (Cdb + CL)', value: '1.5 pF + 2.0 pF = 3.5 pF total' },
        { label: 'Effective Load R\'L', value: '2.0 kΩ (|AM| = 20 V/V)' },
      ],
      deliverables: [
        'Naive `fH(Miller)` prediction ignoring output capacitance.',
        'Input vs output OCTC time constants (`τgs0, τgd0, τout0`).',
        'Accurate OCTC cutoff `fH(OCTC)` and percentage error of the Miller approximation.',
      ],
      hint: 'Combine `Cdb + CL = 3.5 pF` at the drain node (`τout0 = R\'L · (Cgd + Cdb + CL)`). Watch how tiny `Rsig = 50 Ω` shrinks the input time constant!',
      steps: [
        {
          heading: '1. Naive Miller Prediction fH(Miller)',
          formula: 'CM,in = 0.25 pF·(1 + 20) = 5.25 pF  ⇒  Cin = 1.5 + 5.25 = 6.75 pF  ⇒  fH(Miller) = 1 / (2π · 50 Ω · 6.75 pF) = 471.6 MHz',
          note: 'Miller assumes the input pole at `50 Ω × 6.75 pF = 0.34 ns` sets the bandwidth—way too optimistic!',
        },
        {
          heading: '2. Evaluate All OCTC Time Constants',
          formula: 'τin = 50 Ω · 6.75 pF = 0.338 ns   |   τout = R\'L · (Cgd + Cdb + CL) = 2 kΩ · (0.25 + 3.5 pF) = 7.50 ns',
          note: 'Notice the output drain pole (`7.50 ns`) is `22×` slower than the input Miller pole (`0.34 ns`)!',
        },
        {
          heading: '3. Accurate OCTC Bandwidth fH(OCTC)',
          formula: 'b1 = 0.338 + 7.50 = 7.838 ns   ⇒   fH(OCTC) = 1 / (2π · 7.838 ns) = 20.3 MHz',
          note: 'Because `Rsig = 50 Ω` is small, `fH` is set by `R\'L` and `Cdb + CL` at `20.3 MHz`—`23×` lower than naive Miller!',
        },
      ],
      finalDesign:
        '`fH(Miller) = 471.6 MHz` fails severely because low `Rsig = 50 Ω` shifts the dominant pole to the drain (`τout = 7.50 ns`), giving true bandwidth `fH ≈ 20.3 MHz`.',
    },
  ],
  '2.6': [
    {
      id: 'dp-26-1',
      level: 'Standard Design',
      title: 'Analyze High-Frequency Bandwidth of a MOSFET Source Follower (CD)',
      scenario:
        'A Common-Drain (Source Follower) MOSFET buffer (`gm = 5.0 mA/V`, `ro ≈ ∞`) is driven by `Rsig = 10 kΩ` (`RG = 2.0 MΩ`) and feeds `R\'L = RS ∥ RL = 2.0 kΩ`. Internal and load capacitances are `Cgd = 0.5 pF`, `Cgs = 2.0 pF`, and `Cs = Csb + CL = 1.5 pF`. Determine midband gain `AM`, output resistance `Ro`, OCTC resistances `Rgd0, Rgs0, Rs0`, upper `-3 dB` cutoff `fH(OCTC)`, and LHP zero `fZ`.',
      specs: [
        { label: 'Input Network (Rsig, RG)', value: '10 kΩ / 2.0 MΩ' },
        { label: 'MOSFET & Load (gm, R\'L)', value: '5.0 mA/V, 2.0 kΩ' },
        { label: 'Capacitances (Cgd, Cgs, Cs)', value: '0.5 pF, 2.0 pF, 1.5 pF' },
        { label: 'Output Resistance ro', value: '∞ (idealized)' },
      ],
      deliverables: [
        'Midband voltage gain `AM` and output resistance `Ro`.',
        'All three OCTC resistances (`Rgd0, Rgs0, Rs0`) and time constants (`τgd0, τgs0, τs0`).',
        'Estimated bandwidth `fH(OCTC)` and LHP zero `fZ`.',
      ],
      hint: 'Use `Rgd0 = R\'sig`, `Rgs0 = (R\'sig + R\'L) / (1 + gm·R\'L)`, and `Rs0 = R\'L / (1 + gm·R\'L)`. Note `gm·R\'L = 10`.',
      steps: [
        {
          heading: '1. Midband Gain AM & Output Resistance Ro',
          formula: "R'sig = 10 kΩ ∥ 2 MΩ = 9.95 kΩ  ·  AM = (2000/2010)·[10 / (1 + 10)] = +0.905 V/V  |  Ro = 1 / gm = 200 Ω",
          note: 'With `gm·R\'L = 10`, the source follower delivers `+90.5%` of the input signal with `Ro = 200 Ω`.',
        },
        {
          heading: '2. Evaluate All Three OCTC Delays',
          formula: 'Rgd0 = 9.95 kΩ ⇒ τgd0 = 4.98 ns  |  Rgs0 = (9.95k + 2k)/11 = 1.086 kΩ ⇒ τgs0 = 2.17 ns  |  Rs0 = 2k/11 = 181.8 Ω ⇒ τs0 = 0.27 ns',
          note: 'Because the source follows the gate (bootstrapping), `Rgs0` shrinks by `11×`, and `1/gm ∥ R\'L = 181.8 Ω` keeps `τs0` very small (`0.27 ns`)!',
        },
        {
          heading: '3. OCTC Cutoff Frequency fH(OCTC) & LHP Zero fZ',
          formula: 'b1 = 4.98 + 2.17 + 0.27 = 7.42 ns  ⇒  fH(OCTC) = 1 / (2π · 7.42 ns) = 21.4 MHz   |   fZ = gm / (2π·Cgs) = 398 MHz',
          note: 'Notice that an identical MOSFET in CS configuration (`Rsig = 10 kΩ`) would have `fH ≈ 2.0 MHz`—more than `10×` slower!',
        },
      ],
      finalDesign:
        '`AM = +0.905 V/V`, `Ro = 200 Ω`, `b1 = 7.42 ns`, `fH(OCTC) = 21.4 MHz` (vs `2.0 MHz` in CS), and LHP zero `fZ = 398 MHz`.',
    },
    {
      id: 'dp-26-2',
      level: 'Exam / Lab Design',
      title: 'Size Source Follower Bias Current ID to Drive a 10 pF Capacitive Load at 100 MHz',
      scenario:
        'An on-chip Source Follower (`Rsig = 500 Ω`, `RG = ∞`, `Cgd = 0.2 pF`, `Cgs = 1.0 pF`, `R\'L = 2.0 kΩ`) must drive a total source capacitance `Cs = Csb + CL = 10 pF` with `-3 dB` bandwidth `fH ≥ 100 MHz`. Find the minimum transconductance `gm` required, and the minimum bias current `ID` assuming overdrive `Vov = 0.25 V`.',
      specs: [
        { label: 'Driver Rsig / Load R\'L', value: '500 Ω / 2.0 kΩ' },
        { label: 'Device Caps (Cgd, Cgs)', value: '0.2 pF, 1.0 pF' },
        { label: 'Capacitive Load Cs = Csb+CL', value: '10 pF' },
        { label: 'Target Bandwidth & Vov', value: 'fH ≥ 100 MHz, Vov = 0.25 V' },
      ],
      deliverables: [
        'Total permissible OCTC time constant `b1(max)`.',
        'Minimum required transconductance `gm(min)` to keep `τgs0 + τs0` within budget.',
        'Minimum drain bias current `ID(min) = gm·Vov / 2`.',
      ],
      hint: 'Set `b1(max) = 1 / (2π · 100 MHz) = 1.592 ns`. Subtract fixed `τgd0 = Rsig·Cgd = 0.10 ns`, then solve `[(Rsig + R\'L)·Cgs + R\'L·Cs] / (1 + gm·R\'L) ≤ 1.492 ns`.',
      steps: [
        {
          heading: '1. Total Time-Constant Budget & Fixed Gate-Drain Delay',
          formula: 'b1(max) = 1 / (2π · 100 MHz) = 1.592 ns   |   τgd0 = 500 Ω · 0.2 pF = 0.100 ns   ⇒   τgs0 + τs0 ≤ 1.492 ns',
          note: 'Because `Cgd` sees only `500 Ω`, it consumes just `0.10 ns` of the `1.59 ns` budget.',
        },
        {
          heading: '2. Solve for Minimum Transconductance gm(min)',
          formula: 'Numerator = (2500)(1.0 pF) + (2000)(10 pF) = 22.5 ns  ⇒  1 + gm·R\'L ≥ 22.5 / 1.492 = 15.08  ⇒  gm ≥ 14.08 / 2 kΩ = 7.04 mA/V',
          note: 'Notice `gm ≥ 7.04 mA/V` gives `1/gm ≤ 142 Ω`, fast enough to charge `10 pF` at `100 MHz`!',
        },
        {
          heading: '3. Calculate Minimum Drain Current ID(min)',
          formula: 'ID(min) = gm · Vov / 2 = (7.04 mA/V) · (0.25 V) / 2 = 0.88 mA   (choose ID = 1.0 mA for margin)',
          note: 'At `ID = 1.0 mA` (`gm = 8 mA/V`), `b1 = 0.10 + 22.5/17 = 1.42 ns`, yielding `fH = 112 MHz ≥ 100 MHz`.',
        },
      ],
      finalDesign:
        'Minimum `gm = 7.04 mA/V` (`ID ≥ 0.88 mA` at `Vov = 0.25 V`). Choosing `ID = 1.0 mA` achieves `fH = 112 MHz` across `10 pF`.',
    },
  ],
  '2.7': [
    {
      id: 'dp-27-1',
      level: 'Standard Design',
      title: 'Extract Hybrid-π Capacitances, fβ, and fT from BJT Measurement Data',
      scenario:
        'An NPN silicon BJT biased at `IC = 2.6 mA` (`VT = 26 mV`) has low-frequency current gain `β0 = 150`, collector-base capacitance `Cµ = 0.5 pF`, and forward base transit time `τF = 20 ps` with emitter-base depletion capacitance `Cje = 1.5 pF`. Find `gm`, `rπ`, `Cπ`, `fT`, `fβ`, and the magnitude of short-circuit current gain `|hfe|` at `f = 200 MHz`.',
      specs: [
        { label: 'Bias Current IC & β0', value: '2.6 mA, β0 = 150' },
        { label: 'Transit Time τF & Cje', value: '20 ps, 1.5 pF' },
        { label: 'Collector-Base Cap Cµ', value: '0.5 pF' },
        { label: 'Test Frequency f', value: '200 MHz' },
      ],
      deliverables: [
        'Small-signal parameters `gm`, `rπ`, and total `Cπ = τF·gm + Cje`.',
        'Transition frequency `fT` and beta-cutoff frequency `fβ`.',
        'Short-circuit current gain `|hfe|` at `200 MHz` (both linear and dB).',
      ],
      hint: 'Compute `gm = IC / VT = 100 mA/V`, then `Cπ = (20 ps)(0.1 A/V) + 1.5 pF`. Use `fT = gm / [2π(Cπ + Cµ)]` and `fβ = fT / β0`.',
      steps: [
        {
          heading: '1. Find gm, rπ, and Diffusion + Junction Capacitance Cπ',
          formula: 'gm = 2.6 mA / 26 mV = 100 mA/V  |  rπ = β0 / gm = 1.5 kΩ  |  Cπ = (20 ps)(0.1) + 1.5 pF = 3.5 pF',
          note: 'Notice diffusion capacitance `Cde = τF·gm = 2.0 pF` exceeds `Cje = 1.5 pF` at `2.6 mA`.',
        },
        {
          heading: '2. Compute Transition Frequency fT and Beta Cutoff fβ',
          formula: 'fT = 100 mA/V / [2π · (3.5 + 0.5 pF)] = 3.98 GHz   |   fβ = fT / β0 = 3.98 GHz / 150 = 26.5 MHz',
          note: 'Above `26.5 MHz`, short-circuit current gain drops at `−20 dB/dec` until crossing `0 dB` at `3.98 GHz`.',
        },
        {
          heading: '3. Evaluate |hfe| at f = 200 MHz',
          formula: '|hfe(j200 MHz)| = 150 / √[1 + (200 / 26.5)²] = 19.75 V/V (25.9 dB) ≈ fT / f = 3.98 G / 0.2 G = 19.9',
          note: 'In the `−20 dB/dec` rolloff region (`f ≫ fβ`), the fast estimate `|hfe| ≈ fT / f` is accurate within `1%`!',
        },
      ],
      finalDesign:
        '`gm = 100 mA/V`, `rπ = 1.5 kΩ`, `Cπ = 3.5 pF`, `fT = 3.98 GHz`, `fβ = 26.5 MHz`, and `|hfe(200 MHz)| = 19.75` (`25.9 dB`).',
    },
    {
      id: 'dp-27-2',
      level: 'Exam / Lab Design',
      title: 'Apply Gain-Bandwidth Product (GBW) to Size a Single-Stage MOSFET Video Amplifier',
      scenario:
        'An NMOS transistor (`gm = 8.0 mA/V`, `Cgs = 2.0 pF`, `Cgd = 0.25 pF`, `Cdb = 0.75 pF`) is used in a Common-Source stage driven by a `Rsig = 1.0 kΩ` source (`RG = ∞`) and feeding a `CL = 1.0 pF` capacitive load. Find the device `fT`, compute the maximum load resistance `R\'L` that still meets `fH ≥ 25 MHz`, and verify the resulting midband gain `|AM|` and `GBW`.',
      specs: [
        { label: 'MOSFET gm / fT Caps', value: '8.0 mA/V, Cgs = 2.0 pF, Cgd = 0.25 pF' },
        { label: 'Output Caps (Cdb + CL)', value: '0.75 pF + 1.0 pF = 1.75 pF' },
        { label: 'Source Resistance Rsig', value: '1.0 kΩ' },
        { label: 'Bandwidth Spec', value: 'fH ≥ 25 MHz' },
      ],
      deliverables: [
        'Intrinsic MOSFET transition frequency `fT`.',
        'Maximum effective drain load `R\'L(max)` using the OCTC expression `b1(max) = 1/(2π·25 MHz)`.',
        'Midband voltage gain `|AM|` and stage `GBW = |AM|·fH`.',
      ],
      hint: 'Write `b1 = Rsig·Cgs + [Rsig·(1 + gm·R\'L) + R\'L]·Cgd + R\'L·(Cdb + CL) ≤ 6.366 ns` and solve linearly for `R\'L`.',
      steps: [
        {
          heading: '1. Intrinsic MOSFET Transition Frequency fT',
          formula: 'fT = gm / [2π · (Cgs + Cgd)] = 8.0 mA/V / [2π · 2.25 pF] = 566 MHz',
          note: 'Device `fT = 566 MHz` sets an upper physical speed limit far above the `25 MHz` stage target.',
        },
        {
          heading: '2. Solve OCTC Budget b1(max) = 6.366 ns for R\'L(max)',
          formula: '6.366 ns = (1k)(2p) + (1k)(0.25p) + R\'L · [1k·8m·0.25p + 0.25p + 1.75p] = 2.25 ns + R\'L · (4.0 pF/Ω·kΩ)  ⇒  R\'L(max) = 4.116 ns / 4.0 pF = 1.03 kΩ',
          note: 'Notice that Miller capacitance (`Rsig·gm·Cgd = 2.0 pF`) contributes half of the `R\'L` sensitivity (`4.0 pF` total)!',
        },
        {
          heading: '3. Verify Midband Gain |AM| & Stage GBW',
          formula: 'Choose R\'L = 1.0 kΩ  ⇒  |AM| = gm·R\'L = 8.0 V/V (18.1 dB)   |   b1 = 6.25 ns ⇒ fH = 25.5 MHz   |   GBW = 8.0 × 25.5 MHz = 204 MHz',
          note: 'Stage `GBW = 204 MHz` is less than `fT = 566 MHz` because `Rsig = 1 kΩ` and `Cdb + CL` share the bandwidth budget.',
        },
      ],
      finalDesign:
        'MOSFET `fT = 566 MHz`; setting `R\'L = 1.0 kΩ` (`≤ 1.03 kΩ`) yields `|AM| = 8.0 V/V`, `fH = 25.5 MHz` (`≥ 25 MHz`), and `GBW = 204 MHz`.',
    },
  ],
  '3.1': [
    {
      id: 'dp-31-1',
      level: 'Standard Design',
      title: 'Stabilize a Drifting Transistor Amplifier Using Negative Feedback',
      scenario:
        'An open-loop amplifier has nominal voltage gain `A = 800 V/V`, which can drop by `25%` (`A_min = 600 V/V`) due to temperature and transistor replacement. Design a negative feedback loop to achieve a nominal closed-loop gain of `Af ≈ 20 V/V` and verify how much the output gain drifts.',
      specs: [
        { label: 'Nominal Open-Loop Gain A', value: '800 V/V' },
        { label: 'Worst-Case Drift ΔA / A', value: '−25% (A = 600 V/V)' },
        { label: 'Target Closed-Loop Gain Af', value: '≈ 20 V/V' },
      ],
      deliverables: [
        'Required feedback factor `β` and loop gain `Aβ`.',
        'Exact closed-loop gain at nominal `A = 800` and drifted `A = 600`.',
        'Percentage drift in `Af` compared to the `−25%` open-loop drift.',
      ],
      hint: 'Use `Af = A / (1 + Aβ) = 20` to solve for `β`, then recompute `Af` at `A = 600` to see the exact reduction in sensitivity.',
      steps: [
        {
          heading: '1. Solve for Required Feedback Factor β',
          formula: 'Af = A / (1 + Aβ)  ⇒  20 = 800 / (1 + 800β)  ⇒  1 + 800β = 40  ⇒  β = 39 / 800 = 0.04875',
          note: 'Loop gain is `Aβ = 800 × 0.04875 = 39`, giving a desensitivity factor `D = 1 + Aβ = 40`.',
        },
        {
          heading: '2. Check Closed-Loop Gain After −25% Open-Loop Drop',
          formula: 'Af(min) = 600 / (1 + 600 × 0.04875) = 600 / (1 + 29.25) = 600 / 30.25 = 19.83 V/V',
          note: 'Even though `A` plunged by `200 V/V` (`−25%`), `Af` barely moved from `20.00` to `19.83 V/V`!',
        },
        {
          heading: '3. Compare Open-Loop vs. Closed-Loop Percentage Drift',
          formula: 'ΔAf / Af = (19.83 − 20.00) / 20.00 = −0.83%   (vs. −25% open-loop, a 30× reduction)',
          note: 'Small-signal estimate `(ΔA/A) / (1 + Aβ) = −25% / 40 = −0.625%` closely predicts the exact `−0.83%` drop for a large `−25%` swing.',
        },
      ],
      finalDesign:
        'Select `β = 0.0488` (`4.88%`, e.g., resistive divider ratio `≈ 1/20.5`): `D = 40`, `Af = 20.0 V/V`, and a `−25%` drop in `A` causes only a `−0.83%` shift in `Af`.',
    },
    {
      id: 'dp-31-2',
      level: 'Exam / Lab Design',
      title: 'Determine Error Signal xi & Compare Negative vs. Positive Feedback',
      scenario:
        'An amplifier with open-loop gain `A = 100 V/V` receives an input signal `xs = 50 mV`. Compare the closed-loop gain `Af`, error signal `xi`, feedback signal `xf`, and output `xo` for (a) negative feedback with `β = 0.04` and (b) positive feedback with `β = 0.008`.',
      specs: [
        { label: 'Open-Loop Gain A', value: '100 V/V' },
        { label: 'Source Input xs', value: '50 mV' },
        { label: 'Case (a) Negative β', value: '0.040 (Aβ = 4)' },
        { label: 'Case (b) Positive β', value: '0.008 (Aβ = 0.8)' },
      ],
      deliverables: [
        'Closed-loop gain `Af` and output `xo` for both cases.',
        'Feedback signal `xf = β·xo` and net amplifier input `xi = xs ∓ xf`.',
        'Explain what happens in Case (b) if `β` increases from `0.008` to `0.010`.',
      ],
      hint: 'Use `Af = A / (1 + Aβ)` for Case (a) and `Af = A / (1 − Aβ)` for Case (b), then verify `xo = A·xi` in both cases.',
      steps: [
        {
          heading: '1. Case (a) — Negative Feedback (β = 0.04)',
          formula: 'Aβ = 4  ⇒  Af = 100 / (1 + 4) = 20 V/V  ⇒  xo = 20 × 50 mV = 1.00 V',
          note: 'Feedback signal `xf = 0.04 × 1.00 V = 40 mV`, so net error signal `xi = 50 − 40 = 10 mV`. Check: `A·xi = 100 × 10 mV = 1.00 V`.',
        },
        {
          heading: '2. Case (b) — Positive Feedback (β = 0.008)',
          formula: 'Aβ = 0.8  ⇒  Af = 100 / (1 − 0.8) = 500 V/V  ⇒  xo = 500 × 50 mV = 25.0 V',
          note: 'Feedback signal `xf = 0.008 × 25.0 V = 200 mV`, so `xi = 50 + 200 = 250 mV` (`5×` larger than `xs`!). Check: `A·xi = 100 × 250 mV = 25.0 V`.',
        },
        {
          heading: '3. Effect of Raising Positive β to 0.010',
          formula: 'Aβ = 100 × 0.010 = 1.0  ⇒  1 − Aβ = 0  ⇒  Af → ∞ (Oscillation Condition)',
          note: 'At `Aβ = 1`, the circuit sustains an output with zero external input (`xs = 0`)—the Barkhausen threshold used in oscillators.',
        },
      ],
      finalDesign:
        'Negative (`β = 0.04`): `Af = 20`, `xo = 1.00 V`, `xi = 10 mV`. Positive (`β = 0.008`): `Af = 500`, `xo = 25.0 V`, `xi = 250 mV`. At positive `β = 0.010` (`Aβ = 1`), the loop reaches self-oscillation.',
    },
  ],
};

const BjtDcTheveninCircuitSvg: React.FC = () => {
  // Reusable vertical resistor centered at (x, cy) with total span y1..y2 (body 44 px)
  const vResistor = (x: number, y1: number, y2: number, stroke = '#1e293b', dashed = false) => {
    const cy = (y1 + y2) / 2;
    const d = [
      `M ${x} ${y1}`,
      `L ${x} ${cy - 22}`,
      `L ${x + 6} ${cy - 17}`,
      `L ${x - 6} ${cy - 9}`,
      `L ${x + 6} ${cy - 1}`,
      `L ${x - 6} ${cy + 7}`,
      `L ${x + 6} ${cy + 15}`,
      `L ${x} ${cy + 20}`,
      `L ${x} ${y2}`,
    ].join(' ');
    return (
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeDasharray={dashed ? '3 2.5' : undefined}
      />
    );
  };

  // Reusable horizontal resistor centered at (cx, y) with total span x1..x2 (body 44 px)
  const hResistor = (x1: number, x2: number, y: number, stroke = '#1e293b') => {
    const cx = (x1 + x2) / 2;
    const d = [
      `M ${x1} ${y}`,
      `L ${cx - 22} ${y}`,
      `L ${cx - 17} ${y - 6}`,
      `L ${cx - 9} ${y + 6}`,
      `L ${cx - 1} ${y - 6}`,
      `L ${cx + 7} ${y + 6}`,
      `L ${cx + 15} ${y - 6}`,
      `L ${cx + 20} ${y}`,
      `L ${x2} ${y}`,
    ].join(' ');
    return <path d={d} fill="none" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />;
  };

  // Ground symbol starting flush at (x, y)
  const gnd = (x: number, y: number, stroke = '#1e293b') => (
    <g stroke={stroke} strokeWidth="1.7" strokeLinecap="round">
      <line x1={x} y1={y} x2={x} y2={y + 8} />
      <line x1={x - 10} y1={y + 8} x2={x + 10} y2={y + 8} />
      <line x1={x - 6.5} y1={y + 12} x2={x + 6.5} y2={y + 12} />
      <line x1={x - 3} y1={y + 16} x2={x + 3} y2={y + 16} />
    </g>
  );

  // Flush IEEE NPN BJT centered at (cx, cy): Base bar at cx-10, C/E axis at cx+8, C exit cy-18, E exit cy+18
  const npnBjt = (cx: number, cy: number, idSuffix: string) => (
    <g>
      <circle cx={cx} cy={cy} r="21" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
      {/* Base vertical bar */}
      <line x1={cx - 10} y1={cy - 12} x2={cx - 10} y2={cy + 12} stroke="#0f172a" strokeWidth="2.4" />
      {/* Collector diagonal + vertical stub to circle exit */}
      <line x1={cx - 10} y1={cy - 5} x2={cx + 8} y2={cy - 17} stroke="#0f172a" strokeWidth="1.8" />
      <line x1={cx + 8} y1={cy - 17} x2={cx + 8} y2={cy - 22} stroke="#0f172a" strokeWidth="1.8" />
      {/* Emitter diagonal with NPN outward arrow + vertical stub */}
      <line x1={cx - 10} y1={cy + 5} x2={cx + 8} y2={cy + 17} stroke="#0f172a" strokeWidth="1.8" />
      <polygon
        points={`${cx + 7},${cy + 16.5} ${cx - 1},${cy + 15.5} ${cx + 2.5},${cy + 9.5}`}
        fill="#0f172a"
        data-bjt={idSuffix}
      />
      <line x1={cx + 8} y1={cy + 17} x2={cx + 8} y2={cy + 22} stroke="#0f172a" strokeWidth="1.8" />
    </g>
  );

  return (
    <div className="mt-2 rounded-xl border border-slate-200 bg-white p-3">
      <svg
        viewBox="0 0 740 318"
        className="w-full h-auto"
        role="img"
        aria-label="Step 1 DC Equivalent Circuit of the RC-Coupled BJT Amplifier showing open-circuited capacitors CC1, CC2, CE on the left and the Base Thevenin Equivalent Circuit on the right"
      >
        <defs>
          <marker
            id="dc-curr-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto"
          >
            <path d="M 1 1 L 9 5 L 1 9 z" fill="#4f46e5" />
          </marker>
          <marker
            id="dc-trans-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto"
          >
            <path d="M 1 1 L 9 5 L 1 9 z" fill="#4338ca" />
          </marker>
        </defs>

        {/* ===================== PANEL 1: FULL RC-COUPLED CIRCUIT AT DC ===================== */}
        <rect x="6" y="8" width="368" height="302" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
        <text
          x="190"
          y="27"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fill="#0f172a"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
        >
          1A. RC-COUPLED CIRCUIT AT DC (CAPACITORS = OPEN)
        </text>

        {/* +VCC Rail */}
        <line x1="118" y1="60" x2="212" y2="60" stroke="#0f172a" strokeWidth="2" />
        <line x1="165" y1="48" x2="165" y2="60" stroke="#0f172a" strokeWidth="2" />
        <circle cx="165" cy="48" r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
        <text x="165" y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">
          +{renderSvgNotation('VCC', 10)} = 15 V
        </text>

        {/* Voltage Divider R1, R2 */}
        {vResistor(118, 60, 166)}
        <text x="106" y="109" textAnchor="end" fontSize="10" fontWeight="700" fill="#1e293b">
          {renderSvgNotation('R1', 10)}
        </text>
        <text x="106" y="122" textAnchor="end" fontSize="9.5" fill="#475569">
          40 kΩ
        </text>

        {vResistor(118, 166, 268)}
        <text x="106" y="213" textAnchor="end" fontSize="10" fontWeight="700" fill="#1e293b">
          {renderSvgNotation('R2', 10)}
        </text>
        <text x="106" y="226" textAnchor="end" fontSize="9.5" fill="#475569">
          10 kΩ
        </text>

        {/* Base Node + Wire to Q1 */}
        <circle cx="118" cy="166" r="3.2" fill="#0f172a" />
        <line x1="118" y1="166" x2="194" y2="166" stroke="#0f172a" strokeWidth="1.8" />

        {/* Input Coupling Capacitor CC1 (OPEN at DC) */}
        <circle cx="24" cy="166" r="2.8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
        <text x="24" y="154" textAnchor="middle" fontSize="9.5" fill="#64748b">
          {renderSvgNotation('vs', 9.5)}
        </text>
        <line x1="27" y1="166" x2="54" y2="166" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2.5" />
        <line x1="54" y1="154" x2="54" y2="178" stroke="#e11d48" strokeWidth="2" />
        <line x1="63" y1="154" x2="63" y2="178" stroke="#e11d48" strokeWidth="2" />
        <line x1="63" y1="166" x2="118" y2="166" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2.5" />
        <text x="58.5" y="147" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#e11d48">
          OPEN
        </text>
        <text x="58.5" y="191" textAnchor="middle" fontSize="9" fontWeight="600" fill="#be123c">
          {renderSvgNotation('CC1', 9)}
        </text>

        {/* Collector Resistor RC */}
        {vResistor(212, 60, 134)}
        <text x="224" y="93" fontSize="10" fontWeight="700" fill="#1e293b">
          {renderSvgNotation('RC', 10)}
        </text>
        <text x="224" y="106" fontSize="9.5" fill="#475569">
          2.2 kΩ
        </text>
        <line x1="212" y1="134" x2="212" y2="144" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="212" cy="134" r="3.2" fill="#0f172a" />

        {/* BJT Q1 */}
        {npnBjt(204, 166, 'p1')}
        <text x="179" y="146" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#334155">
          {renderSvgNotation('Q1', 9.5)}
        </text>
        <text x="179" y="160" textAnchor="end" fontSize="9" fontWeight="700" fill="#312e81">
          B
        </text>
        <text x="220" y="146" textAnchor="start" fontSize="9" fontWeight="700" fill="#065f46">
          C
        </text>
        <text x="220" y="191" textAnchor="start" fontSize="9" fontWeight="700" fill="#b45309">
          E
        </text>

        {/* Emitter Resistor RE */}
        <line x1="212" y1="188" x2="212" y2="198" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="212" cy="198" r="3.2" fill="#0f172a" />
        {vResistor(212, 198, 268)}
        <text x="200" y="230" textAnchor="end" fontSize="10" fontWeight="700" fill="#1e293b">
          {renderSvgNotation('RE', 10)}
        </text>
        <text x="200" y="243" textAnchor="end" fontSize="9.5" fill="#475569">
          1.0 kΩ
        </text>

        {/* Output Coupling Capacitor CC2 + Isolated RL */}
        <line x1="212" y1="134" x2="264" y2="134" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2.5" />
        <line x1="264" y1="122" x2="264" y2="146" stroke="#e11d48" strokeWidth="2" />
        <line x1="273" y1="122" x2="273" y2="146" stroke="#e11d48" strokeWidth="2" />
        <line x1="273" y1="134" x2="314" y2="134" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2.5" />
        <text x="268.5" y="116" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#e11d48">
          OPEN
        </text>
        <text x="268.5" y="157" textAnchor="middle" fontSize="9" fontWeight="600" fill="#be123c">
          {renderSvgNotation('CC2', 9)}
        </text>
        {vResistor(314, 134, 206, '#94a3b8', true)}
        {gnd(314, 206, '#94a3b8')}
        <text x="326" y="166" fontSize="9.5" fontWeight="700" fill="#64748b">
          {renderSvgNotation('RL', 9.5)}
        </text>
        <text x="326" y="178" fontSize="8.5" fill="#94a3b8">
          10 kΩ
        </text>
        <text x="326" y="190" fontSize="8" fontStyle="italic" fill="#94a3b8">
          (no DC)
        </text>

        {/* Emitter Bypass Capacitor CE (OPEN at DC) */}
        <path
          d="M 212 198 L 260 198 L 260 228"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="1.5"
          strokeDasharray="3 2.5"
        />
        <line x1="248" y1="228" x2="272" y2="228" stroke="#e11d48" strokeWidth="2" />
        <line x1="248" y1="236" x2="272" y2="236" stroke="#e11d48" strokeWidth="2" />
        <path
          d="M 260 236 L 260 268 L 212 268"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="1.5"
          strokeDasharray="3 2.5"
        />
        <text x="278" y="232" fontSize="9" fontWeight="700" fill="#be123c">
          {renderSvgNotation('CE', 9)}
        </text>
        <text x="278" y="244" fontSize="8.5" fontWeight="700" fill="#e11d48">
          OPEN
        </text>

        {/* Ground Rail Panel 1 */}
        <line x1="118" y1="268" x2="212" y2="268" stroke="#0f172a" strokeWidth="2" />
        {gnd(165, 268)}

        {/* Highlight dashed box around Base Divider being Thevenized */}
        <rect
          x="74"
          y="72"
          width="60"
          height="184"
          rx="6"
          fill="none"
          stroke="#6366f1"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <text x="104" y="298" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#4338ca">
          Thevenize {renderSvgNotation('R1, R2, VCC', 8.5)}
        </text>

        {/* ===================== TRANSITION ARROW ===================== */}
        <line
          x1="378"
          y1="162"
          x2="404"
          y2="162"
          stroke="#4338ca"
          strokeWidth="2.2"
          markerEnd="url(#dc-trans-arrow)"
        />
        <text x="392" y="148" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4338ca">
          DC
        </text>
        <text x="392" y="178" textAnchor="middle" fontSize="8" fontWeight="600" fill="#4338ca">
          Thév.
        </text>

        {/* ===================== PANEL 2: DC THEVENIN EQUIVALENT ===================== */}
        <rect x="410" y="8" width="324" height="302" rx="10" fill="#eef2ff" fillOpacity="0.45" stroke="#a5b4fc" strokeWidth="1.2" />
        <text
          x="572"
          y="27"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fill="#312e81"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
        >
          1B. DC THEVENIN EQUIVALENT (FOR KVL)
        </text>

        {/* BJT Parameter Badge */}
        <rect x="634" y="40" width="90" height="32" rx="6" fill="#ffffff" stroke="#c7d2fe" strokeWidth="1" />
        <text x="679" y="53" textAnchor="middle" fontSize="9" fontWeight="700" fill="#312e81">
          β = 100
        </text>
        <text x="679" y="66" textAnchor="middle" fontSize="9" fontWeight="600" fill="#4338ca">
          {renderSvgNotation('VBE', 9)} = 0.7 V
        </text>

        {/* +VCC Node */}
        <line x1="594" y1="48" x2="594" y2="60" stroke="#0f172a" strokeWidth="2" />
        <circle cx="594" cy="48" r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
        <text x="594" y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">
          +{renderSvgNotation('VCC', 10)} = 15 V
        </text>

        {/* Vth Voltage Source at x=478, y=217 */}
        <line x1="478" y1="166" x2="478" y2="202" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="478" cy="217" r="15" fill="#ffffff" stroke="#4338ca" strokeWidth="1.8" />
        <text x="478" y="213" textAnchor="middle" fontSize="11" fontWeight="700" fill="#4338ca">
          +
        </text>
        <text x="478" y="227" textAnchor="middle" fontSize="11" fontWeight="700" fill="#4338ca">
          −
        </text>
        <line x1="478" y1="232" x2="478" y2="268" stroke="#0f172a" strokeWidth="1.8" />
        <text x="457" y="214" textAnchor="end" fontSize="10" fontWeight="700" fill="#312e81">
          {renderSvgNotation('Vth', 10)}
        </text>
        <text x="457" y="227" textAnchor="end" fontSize="9.5" fontWeight="600" fill="#4338ca">
          3.00 V
        </text>

        {/* Rth Horizontal Resistor along y=166 from x=478 to x=576 */}
        {hResistor(478, 554, 166)}
        <line x1="554" y1="166" x2="576" y2="166" stroke="#0f172a" strokeWidth="1.8" />
        <text x="516" y="146" textAnchor="middle" fontSize="10" fontWeight="700" fill="#312e81">
          {renderSvgNotation('Rth', 10)} = 8.00 kΩ
        </text>

        {/* IBQ current arrow */}
        <line
          x1="546"
          y1="158"
          x2="566"
          y2="158"
          stroke="#4f46e5"
          strokeWidth="1.6"
          markerEnd="url(#dc-curr-arrow)"
        />
        <text x="555" y="152" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4338ca">
          {renderSvgNotation('IBQ', 9)}
        </text>
        <circle cx="566" cy="166" r="2.8" fill="#4338ca" />
        <text x="562" y="180" textAnchor="end" fontSize="9" fontWeight="700" fill="#312e81">
          B ({renderSvgNotation('VB', 9)})
        </text>

        {/* RC vertical at x=594 */}
        {vResistor(594, 60, 134)}
        <text x="606" y="94" fontSize="10" fontWeight="700" fill="#1e293b">
          {renderSvgNotation('RC', 10)} = 2.2 kΩ
        </text>
        <line x1="594" y1="134" x2="594" y2="144" stroke="#0f172a" strokeWidth="1.8" />
        {/* ICQ arrow */}
        <line
          x1="585"
          y1="118"
          x2="585"
          y2="136"
          stroke="#4f46e5"
          strokeWidth="1.6"
          markerEnd="url(#dc-curr-arrow)"
        />
        <text x="579" y="130" textAnchor="end" fontSize="9" fontWeight="700" fill="#4338ca">
          {renderSvgNotation('ICQ', 9)}
        </text>
        <circle cx="594" cy="134" r="3" fill="#4338ca" />
        <text x="606" y="137" fontSize="9.5" fontWeight="700" fill="#065f46">
          C ({renderSvgNotation('VC', 9.5)})
        </text>

        {/* BJT Q1 in Panel 2 */}
        {npnBjt(586, 166, 'p2')}

        {/* Emitter & RE */}
        <line x1="594" y1="188" x2="594" y2="198" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="594" cy="198" r="3" fill="#4338ca" />
        <text x="606" y="201" fontSize="9.5" fontWeight="700" fill="#b45309">
          E ({renderSvgNotation('VE', 9.5)})
        </text>
        {vResistor(594, 198, 268)}
        <text x="606" y="230" fontSize="10" fontWeight="700" fill="#1e293b">
          {renderSvgNotation('RE', 10)} = 1.0 kΩ
        </text>
        <text x="606" y="244" fontSize="9" fontWeight="600" fill="#4338ca">
          {renderSvgNotation('IEQ', 9)} = (β+1){renderSvgNotation('IBQ', 9)}
        </text>

        {/* Ground Rail Panel 2 */}
        <line x1="478" y1="268" x2="594" y2="268" stroke="#0f172a" strokeWidth="2" />
        {gnd(536, 268)}

        {/* Base-Emitter KVL Loop Indicator */}
        <path
          d="M 516 232 A 22 22 0 1 1 552 240"
          fill="none"
          stroke="#6366f1"
          strokeWidth="1.4"
          strokeDasharray="3 2.5"
          markerEnd="url(#dc-curr-arrow)"
        />
        <text x="536" y="227" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4338ca">
          BE KVL
        </text>
        <text x="536" y="238" textAnchor="middle" fontSize="8" fontWeight="600" fill="#4f46e5">
          Loop
        </text>

        {/* Bottom Caption Panel 2 */}
        <text x="572" y="298" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#312e81">
          Step 2 KVL: {renderSvgNotation('Vth − IBQ·Rth − VBE − IEQ·RE = 0', 8.5)}
        </text>
      </svg>
    </div>
  );
};

const BjtQPointLoadLineSvg: React.FC = () => {
  // Coordinate system: VCE from 0..16 V -> x = 78..558 (30 px/V)
  // IC from 0..5.2 mA -> y = 220..48 (33.08 px/mA)
  const xForV = (v: number) => 78 + v * 30;
  const yForI = (i: number) => 220 - i * 33.08;

  const x0 = xForV(0);
  const y0 = yForI(0);
  const xCutoff = xForV(15.0); // 528
  const ySat = yForI(4.69); // 64.9
  const xQ = xForV(8.23); // 324.9
  const yQ = yForI(2.11); // 150.2
  const xMid = xForV(7.5); // 303.0
  const yMid = yForI(2.345); // 142.4

  return (
    <div className="mt-2 rounded-xl border border-slate-200 bg-white p-3">
      <svg
        viewBox="0 0 650 282"
        className="w-full h-auto"
        role="img"
        aria-label="DC Load Line and Q-Point plot showing Saturation, Active, and Cutoff regions with Q-point at VCEQ = 8.23 V and ICQ = 2.11 mA"
      >
        <defs>
          <marker
            id="qpt-arrow-end"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 1 1 L 9 5 L 1 9 z" fill="#4f46e5" />
          </marker>
          <marker
            id="qpt-axis-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 1 1 L 9 5 L 1 9 z" fill="#475569" />
          </marker>
        </defs>

        {/* Title */}
        <text
          x="325"
          y="20"
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill="#1e293b"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
        >
          DC LOAD LINE &amp; Q-POINT VERIFICATION ({renderSvgNotation('VCC = 15 V', 11.5)}, {renderSvgNotation('RC + RE = 3.2 kΩ', 11.5)})
        </text>

        {/* Operating Region Shading */}
        {/* Saturation Zone (VCE <= ~0.2 V, visually widened slightly for readability) */}
        <rect x={x0} y={44} width={22} height={y0 - 44} fill="#fff1f2" />
        <line
          x1={x0 + 22}
          y1={44}
          x2={x0 + 22}
          y2={y0}
          stroke="#fda4af"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <text
          x={x0 + 11}
          y={128}
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="700"
          fill="#be123c"
          transform={`rotate(-90 ${x0 + 11} 128)`}
        >
          SATURATION (≤0.2 V)
        </text>

        {/* Cutoff Zone */}
        <rect x={x0 + 22} y={y0 - 14} width={546 - (x0 + 22)} height={14} fill="#fffbeb" />
        <text x={205} y={y0 - 4} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#b45309">
          CUTOFF REGION ({renderSvgNotation('IC ≈ 0', 8.5)})
        </text>

        {/* Active Region subtle label */}
        <rect
          x="388"
          y="48"
          width="178"
          height="24"
          rx="6"
          fill="#ecfdf5"
          stroke="#a7f3d0"
          strokeWidth="1"
        />
        <text x="477" y="64" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
          ACTIVE REGION (Linear Amp)
        </text>

        {/* Subtle BJT IB Family Curves */}
        {/* IB = 35 uA */}
        <path
          d={`M ${x0} ${y0} Q ${x0 + 12} ${yForI(3.5)}, ${x0 + 26} ${yForI(3.5)} L 548 ${yForI(3.5)}`}
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="1.2"
        />
        <text x="554" y={yForI(3.5) + 3} fontSize="9.5" fill="#64748b" fontFamily="ui-monospace, monospace">
          {renderSvgNotation('IB', 9.5)} = 35 µA
        </text>

        {/* IBQ = 21.1 uA (Active curve through Q) */}
        <path
          d={`M ${x0} ${y0} Q ${x0 + 12} ${yQ}, ${x0 + 26} ${yQ} L 548 ${yQ}`}
          fill="none"
          stroke="#a5b4fc"
          strokeWidth="1.6"
        />
        <text x="554" y={yQ + 3} fontSize="9.5" fontWeight="700" fill="#4338ca" fontFamily="ui-monospace, monospace">
          {renderSvgNotation('IBQ', 9.5)} = 21.1 µA
        </text>

        {/* IB = 10 uA */}
        <path
          d={`M ${x0} ${y0} Q ${x0 + 12} ${yForI(1.0)}, ${x0 + 26} ${yForI(1.0)} L 548 ${yForI(1.0)}`}
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="1.2"
        />
        <text x="554" y={yForI(1.0) + 3} fontSize="9.5" fill="#64748b" fontFamily="ui-monospace, monospace">
          {renderSvgNotation('IB', 9.5)} = 10 µA
        </text>

        {/* Axes */}
        <line
          x1={x0}
          y1={y0}
          x2={x0}
          y2={36}
          stroke="#475569"
          strokeWidth="1.6"
          markerEnd="url(#qpt-axis-arrow)"
        />
        <line
          x1={x0}
          y1={y0}
          x2={564}
          y2={y0}
          stroke="#475569"
          strokeWidth="1.6"
          markerEnd="url(#qpt-axis-arrow)"
        />

        {/* Axis Titles */}
        <text x="36" y="42" fontSize="11" fontWeight="700" fill="#1e293b">
          {renderSvgNotation('IC', 11)} (mA)
        </text>
        <text x="572" y={y0 + 4} fontSize="11" fontWeight="700" fill="#1e293b">
          {renderSvgNotation('VCE', 11)} (V)
        </text>

        {/* DC Load Line */}
        <line
          x1={x0}
          y1={ySat}
          x2={xCutoff}
          y2={y0}
          stroke="#0f172a"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Symmetrical AC Swing Double-Arrow parallel to DC load line around Q */}
        <line
          x1={xQ - 72}
          y1={yQ - 25 + 14}
          x2={xQ + 72}
          y2={yQ + 25 + 14}
          stroke="#4f46e5"
          strokeWidth="1.6"
          markerStart="url(#qpt-arrow-end)"
          markerEnd="url(#qpt-arrow-end)"
        />
        <text
          x={xQ - 16}
          y={yQ + 31}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="600"
          fill="#4338ca"
          transform={`rotate(19.1 ${xQ - 16} ${yQ + 31})`}
        >
          Balanced AC swing room (up &amp; down)
        </text>

        {/* Ideal Center Reference (VCC / 2 = 7.5 V) */}
        <circle cx={xMid} cy={yMid} r="3.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.2" />
        <line
          x1={xMid}
          y1={yMid - 4}
          x2={xMid - 34}
          y2={106}
          stroke="#10b981"
          strokeWidth="1"
          strokeDasharray="2.5 2.5"
        />
        <rect
          x="166"
          y="87"
          width="146"
          height="20"
          rx="5"
          fill="#f0fdf4"
          stroke="#86efac"
          strokeWidth="1"
        />
        <text x="239" y="100" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#047857">
          Ideal center: {renderSvgNotation('VCC', 9.5)}/2 = 7.5 V
        </text>

        {/* Q-Point Projections */}
        <line
          x1={x0}
          y1={yQ}
          x2={xQ}
          y2={yQ}
          stroke="#4f46e5"
          strokeWidth="1.3"
          strokeDasharray="4 3"
        />
        <line
          x1={xQ}
          y1={yQ}
          x2={xQ}
          y2={y0}
          stroke="#4f46e5"
          strokeWidth="1.3"
          strokeDasharray="4 3"
        />

        {/* Endpoints */}
        <circle cx={x0} cy={ySat} r="4.5" fill="#e11d48" stroke="#ffffff" strokeWidth="1.5" />
        <line x1={x0 + 6} y1={ySat} x2={116} y2={58} stroke="#e11d48" strokeWidth="1" />
        <text x="120" y="61" fontSize="10" fontWeight="700" fill="#be123c">
          {renderSvgNotation('IC(sat)', 10)} = 4.69 mA
        </text>
        <text x={x0 - 8} y={ySat + 4} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#be123c">
          4.69
        </text>

        <circle cx={xCutoff} cy={y0} r="4.5" fill="#d97706" stroke="#ffffff" strokeWidth="1.5" />
        <text x={xCutoff} y={y0 + 16} textAnchor="middle" fontSize="10" fontWeight="700" fill="#b45309">
          15.0 V
        </text>
        <text x={xCutoff} y={y0 + 30} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#92400e">
          {renderSvgNotation('VCE(cutoff) = VCC', 9.5)}
        </text>

        {/* Y-axis Q-point tick label */}
        <text x={x0 - 8} y={yQ + 4} textAnchor="end" fontSize="10" fontWeight="700" fill="#4338ca">
          2.11
        </text>
        <text x={x0 - 8} y={yQ + 15} textAnchor="end" fontSize="8.5" fontWeight="600" fill="#4f46e5">
          (45%)
        </text>

        {/* X-axis Q-point tick label */}
        <text x={xQ} y={y0 + 16} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#4338ca">
          {renderSvgNotation('VCEQ = 8.23 V', 10.5)}
        </text>
        <text x={x0} y={y0 + 16} textAnchor="middle" fontSize="9.5" fill="#64748b">
          0 V
        </text>

        {/* Q-Point Marker & Callout Box */}
        <circle cx={xQ} cy={yQ} r="9" fill="#4f46e5" fillOpacity="0.18" />
        <circle cx={xQ} cy={yQ} r="5" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
        <line x1={xQ + 6} y1={yQ - 5} x2={364} y2={114} stroke="#4f46e5" strokeWidth="1.2" />
        <rect
          x="364"
          y="85"
          width="174"
          height="42"
          rx="7"
          fill="#eef2ff"
          stroke="#818cf8"
          strokeWidth="1.3"
        />
        <text x="374" y="101" fontSize="10.5" fontWeight="700" fill="#312e81">
          Q-Point ({renderSvgNotation('8.23 V, 2.11 mA', 10.5)})
        </text>
        <text x="374" y="117" fontSize="9.5" fontWeight="600" fill="#4338ca">
          Active Region · Safe from both limits
        </text>

        {/* Footer takeaway caption */}
        <text x="325" y="272" textAnchor="middle" fontSize="9.5" fill="#475569">
          Too close to left = clips in Saturation (0.2 V)  |  Too close to right = clips in Cutoff (15 V)  |  Center = Max AC Swing
        </text>
      </svg>
    </div>
  );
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
  const problems =
    TOPIC_DESIGN_PROBLEMS[topicId] ?? UNIT_345_DESIGN_PROBLEMS[topicId] ?? [];
  const [revealedSteps, setRevealedSteps] = useState<Record<string, number>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});

  if (topicId === '1.5') {
    return <Topic15NumericalProblems onAskTutor={onAskTutor} />;
  }

  if (!isTopicImplemented || problems.length === 0) {
    return (
      <section className="bg-white rounded border border-slate-200 p-6 sm:p-8 space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-[#102a4c]">
            {topicId} {topicTitle} — Numerical Problems
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl">
            Worked numerical problems for Topic {topicId} are not currently available. Additional worked examples may be requested through ECA Help.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onAskTutor(
              `Give me a realistic undergraduate engineering design problem with step-by-step calculations for Topic ${topicId}: ${topicTitle}.`
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#102a4c] hover:bg-[#1b3f73] rounded transition-colors whitespace-nowrap"
        >
          Request Practice Problem (ECA Help)
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="bg-white rounded border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#102a4c]">
              {topicId} {topicTitle} — Numerical Problems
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
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#102a4c] bg-[#eef3f9] border border-[#c5d4e8] hover:bg-[#e1ebf7] rounded transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
          >
            New Problem Variation (ECA Help)
          </button>
        </div>
      </section>

      {/* Numerical & Design Problem Cards */}
      {problems.map((prob, idx) => {
        const shownCount = revealedSteps[prob.id] ?? 0;
        const allShown = shownCount >= prob.steps.length;
        const hintVisible = Boolean(showHints[prob.id]);

        return (
          <section
            key={prob.id}
            className="bg-white rounded border border-slate-200 overflow-hidden"
          >
            {/* Problem Title Bar */}
            <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-mono font-semibold text-[#1b3f73]">
                  PROBLEM {idx + 1} · {prob.level.toUpperCase()}
                </div>
                <h3 className="text-lg font-bold text-[#102a4c] mt-0.5">
                  {formatProseNotation(prob.title, `dp-t-${prob.id}`)}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setShowHints((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 hover:bg-amber-100 transition-colors whitespace-nowrap"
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 transition-colors whitespace-nowrap"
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
                          {formatProseNotation(sp.label, `dp-sp-${sp.label}`)}
                        </div>
                        <div className="text-xs sm:text-sm font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                          <RichMathText text={sp.value} inline />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded border border-[#c5d4e8] bg-[#eef3f9]/50 p-4 space-y-2">
                  <div className="text-[11px] font-mono font-bold text-[#102a4c] uppercase">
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
                <div className="rounded bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-950 flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Hint: </strong>
                    <RichMathText text={prob.hint} inline />
                  </div>
                </div>
              )}

              {/* Step-by-Step Solution Controls */}
              <div className="pt-2 border-t border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono font-bold text-slate-700">
                    WORKED EXAMPLE STEPS ({shownCount} / {prob.steps.length} REVEALED)
                  </div>
                </div>

                {/* Revealed Steps */}
                {shownCount > 0 && (
                  <div className="space-y-2.5">
                    {prob.steps.slice(0, shownCount).map((st) => (
                      <div
                        key={st.heading}
                        className="rounded border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5"
                      >
                        <div className="text-xs sm:text-sm font-bold text-[#102a4c]">
                          {formatProseNotation(st.heading, `dp-sh-${st.heading}`)}
                        </div>
                        <MathFormula formula={st.formula} display />
                        <p className="text-xs sm:text-sm text-slate-700 leading-snug">
                          <RichMathText text={st.note} inline />
                        </p>
                        {st.bullets && st.bullets.length > 0 && (
                          <ul className="list-disc pl-5 space-y-1.5 pt-1 text-xs sm:text-sm text-slate-700 leading-snug">
                            {st.bullets.map((b) => (
                              <li key={b}>
                                <RichMathText text={b} inline />
                              </li>
                            ))}
                          </ul>
                        )}
                        {st.visual === 'bjt-dc-thevenin' && <BjtDcTheveninCircuitSvg />}
                        {st.visual === 'bjt-qpoint-loadline' && <BjtQPointLoadLineSvg />}
                      </div>
                    ))}
                  </div>
                )}

                {/* Final Verified Summary (shown once all steps are revealed) */}
                {allShown && (
                  <div className="rounded bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-950 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Summary: </strong>
                      <RichMathText text={prob.finalDesign} inline />
                    </div>
                  </div>
                )}

                {/* Bottom Action Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] font-mono text-slate-500">
                    {allShown
                      ? `All ${prob.steps.length} steps revealed`
                      : shownCount === 0
                        ? 'Select to reveal the step-by-step derivation'
                        : `Showing ${shownCount} of ${prob.steps.length} steps`}
                  </span>

                  <div className="flex items-center gap-2">
                    {shownCount > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSteps((prev) => ({ ...prev, [prob.id]: 0 }))
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium text-slate-700 bg-slate-100 border border-slate-300 hover:bg-slate-200 transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset
                      </button>
                    )}

                    {!allShown && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSteps((prev) => ({
                            ...prev,
                            [prob.id]: Math.min(prob.steps.length, (prev[prob.id] ?? 0) + 1),
                          }))
                        }
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded text-xs font-semibold bg-[#102a4c] text-white hover:bg-[#1b3f73] transition-colors whitespace-nowrap"
                      >
                        Reveal Step {shownCount + 1}
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
};
