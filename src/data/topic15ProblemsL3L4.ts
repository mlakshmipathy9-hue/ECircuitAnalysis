import {
  CircuitConfig,
  ProblemLevel,
  SolutionStep,
  Topic15Problem,
  fmtMa,
  fmtMs,
  fmtOhm,
  fmtUa,
  fmtV,
  nearestE24,
  parallel,
  roundTo,
  solveAcSmallSignal,
  solveDcExact,
} from './topic15Engine';
import { buildLevel1Problem, buildLevel2Problem } from './topic15ProblemsL1L2';

// Deterministic small variant offset helper for "Practice a Similar Problem"
function pickVariant<T>(options: T[], seed: number): T {
  const idx = ((seed % options.length) + options.length) % options.length;
  return options[idx];
}

// ============================================================================
// LEVEL 3 – ADVANCED (10 PROBLEMS: AC SMALL-SIGNAL AMPLIFIER ANALYSIS)
// Exact 9-step solution format required:
// 1. Given data
// 2. Required parameters
// 3. Original circuit diagram
// 4. AC equivalent circuit
// 5. Relevant small-signal equations (with hybrid-π diagram)
// 6. Step-by-step parameter calculations
// 7. Voltage gain calculation (with signal representation where useful)
// 8. Final answer with units
// 9. Engineering interpretation
// ============================================================================

export function buildLevel3Problem(index: number, seed = 0): Topic15Problem {
  const num = index + 1;

  switch (index) {
    // ------------------------------------------------------------------------
    // L3-P1: Transconductance (gm), rπ, and Unloaded Bypassed Midband Gain
    // ------------------------------------------------------------------------
    case 0: {
      const v = pickVariant(
        [
          { vcc: 12, r1: 33000, r2: 6800, rc: 2700, re: 1000, beta: 120 },
          { vcc: 15, r1: 39000, r2: 8200, rc: 3300, re: 1200, beta: 100 },
          { vcc: 12, r1: 27000, r2: 5600, rc: 2200, re: 820, beta: 150 },
        ],
        seed
      );
      const dc = solveDcExact({ ...v, vbe: 0.7 });
      const ac = solveAcSmallSignal({
        dc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        reTotal: v.re,
        reUnbypassed: 0,
        beta: v.beta,
        vt: 0.025,
      });

      const circuit: CircuitConfig = {
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: v.re,
        beta: v.beta,
        vbe: 0.7,
        vt: 0.025,
        hasCapacitors: true,
        hasCeBypass: true,
        c1Label: '10 µF',
        c2Label: '10 µF',
        ceLabel: '100 µF',
      };

      const acWave = {
        viPeakMv: 5,
        avPrimary: ac.avMid,
        primaryLabel: `Bypassed Output (Av = ${ac.avMid.toFixed(1)} V/V)`,
        title: 'Small-Signal Input vs Inverted Midband Output (vi = 5 mV peak)',
      };

      return {
        id: `t15-l3-p1-s${seed}`,
        level: 3,
        numberInLevel: num,
        conceptTag: 'Hybrid-π Parameters & Unloaded Gain',
        title: 'Small-Signal Parameters (gm, rπ) and Unloaded Bypassed Voltage Gain',
        statement: `A single-stage RC-coupled common-emitter BJT amplifier has \`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\` (fully bypassed by \`CE\`), and \`β = ${v.beta}\`. Assuming an ideal signal source (\`Rsig = 0\`), open-circuit output (\`RL = ∞\`), and neglecting the Early effect (\`ro = ∞\`), determine \`ICQ\`, transconductance \`gm\`, base-emitter small-signal resistance \`rπ\`, and unloaded midband voltage gain \`Av\`.`,
        givenData: [
          { label: 'VCC', value: fmtV(v.vcc, 0) },
          { label: 'R1 / R2', value: `${fmtOhm(v.r1)} / ${fmtOhm(v.r2)}` },
          { label: 'RC / RE', value: `${fmtOhm(v.rc)} / ${fmtOhm(v.re)} (CE bypassed)` },
          { label: 'β (hfe)', value: `${v.beta}` },
          { label: 'Source / Load', value: 'Rsig = 0 Ω, RL = ∞ (unloaded)' },
        ],
        requiredQuantities: [
          'DC collector current `ICQ` (mA)',
          'Small-signal transconductance `gm` (mS)',
          'Hybrid-π base-emitter resistance `rπ` (kΩ)',
          'Unloaded midband voltage gain `Av = vo / vi` (V/V)',
        ],
        assumptions: [
          'Silicon NPN BJT in active region with `VBE = 0.7 V` and thermal voltage `VT = 25 mV` at room temperature.',
          'At midband frequencies, coupling capacitors `C1, C2` and bypass capacitor `CE` behave as AC short circuits.',
          'Early effect is neglected (`VA = ∞`, `ro = ∞`), and the output is open-circuited (`RL = ∞`).',
        ],
        keyFormulas: [
          'gm = ICQ / VT',
          'rπ = β / gm = β · VT / ICQ',
          'Av = −gm · RC   (unloaded, fully bypassed CE stage)',
        ],
        hint: 'First compute `ICQ` from the exact DC Thévenin bias circuit, then evaluate `gm = ICQ / 25 mV`, `rπ = β / gm`, and `Av = −gm · RC`.',
        circuit,
        primaryDiagram: 'full-rc-coupled',
        primaryDiagramTitle: 'Original RC-Coupled CE Amplifier (Fully Bypassed Emitter)',
        secondaryDiagrams: [
          { kind: 'ac-equivalent', title: 'Midband AC Equivalent Circuit' },
          { kind: 'hybrid-pi', title: 'Small-Signal Hybrid-π Equivalent Circuit' },
        ],
        acWaveData: acWave,
        steps: [
          {
            stepNumber: 1,
            heading: 'Given Data',
            explanation: `\`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\` (fully bypassed by \`CE\`), \`β = ${v.beta}\`, \`VBE = 0.7 V\`, \`VT = 25 mV\`, \`Rsig = 0\`, \`RL = ∞\`, and \`ro = ∞\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Required Parameters',
            explanation: 'Determine the DC collector current `ICQ`, transconductance `gm`, hybrid-π resistance `rπ`, and unloaded midband voltage gain `Av = vo / vi`.',
          },
          {
            stepNumber: 3,
            heading: 'Original Circuit Diagram',
            explanation: 'The complete single-stage voltage-divider biased RC-coupled CE amplifier with emitter bypass capacitor `CE` connected across `RE`.',
            diagram: 'full-rc-coupled',
            diagramCaption: 'Original circuit prior to midband AC simplification.',
          },
          {
            stepNumber: 4,
            heading: 'AC Equivalent Circuit',
            explanation: 'Set `VCC` to AC ground (`0 V`) and replace `C1`, `C2`, and `CE` with AC short circuits. The emitter connects directly to AC ground while `R1` and `R2` appear in parallel at the base.',
            diagram: 'ac-equivalent',
            diagramCaption: 'Midband AC equivalent showing grounded emitter and parallel bias resistors.',
          },
          {
            stepNumber: 5,
            heading: 'Relevant Small-Signal Equations',
            formula: 'gm = ICQ / VT   |   rπ = β / gm   |   Av = vo / vi = −gm · RC',
            explanation: 'Replacing the BJT with its hybrid-π model (`rπ` between base and emitter, controlled current source `gm·vπ` from collector to emitter, `ro = ∞`) yields the small-signal network below.',
            diagram: 'hybrid-pi',
            diagramCaption: 'Hybrid-π equivalent circuit for the fully bypassed unloaded CE stage.',
          },
          {
            stepNumber: 6,
            heading: 'Step-by-Step Parameter Calculations',
            formula: `VTh = ${fmtV(dc.vTh)}, RTh = ${fmtOhm(dc.rTh)} ⇒ ICQ = ${fmtMa(dc.ic)}`,
            calculation: `gm = ${fmtMa(dc.ic)} / 25 mV = ${fmtMs(ac.gm)}   |   rπ = ${v.beta} / ${(ac.gm * 1e3).toFixed(2)} mS = ${fmtOhm(ac.rPi)}`,
            explanation: `From DC bias analysis, \`IBQ = (${dc.vTh.toFixed(2)} − 0.7) / (${fmtOhm(dc.rTh)} + ${v.beta + 1}·${fmtOhm(v.re)}) = ${fmtUa(dc.ib)}\`, giving \`ICQ = ${fmtMa(dc.ic)}\` and \`VCEQ = ${fmtV(dc.vce)}\` (Active region). Therefore \`gm = ${fmtMs(ac.gm)}\` and \`rπ = ${fmtOhm(ac.rPi)}\`.`,
          },
          {
            stepNumber: 7,
            heading: 'Voltage Gain Calculation',
            formula: `Av = −gm · RC = −(${(ac.gm * 1e3).toFixed(2)} mS)(${fmtOhm(v.rc)}) = ${ac.avMid.toFixed(1)} V/V`,
            explanation: `With \`vπ = vi\` (emitter grounded for AC) and \`vo = −gm·vπ·RC\`, the unloaded midband voltage gain is \`Av = ${ac.avMid.toFixed(1)} V/V\` (\`${(20 * Math.log10(Math.abs(ac.avMid))).toFixed(1)} dB\`).`,
            acWave,
          },
          {
            stepNumber: 8,
            heading: 'Final Answer with Units',
            explanation: `\`ICQ = ${fmtMa(dc.ic)}\`, \`gm = ${fmtMs(ac.gm)}\`, \`rπ = ${fmtOhm(ac.rPi)}\`, and \`Av = ${ac.avMid.toFixed(1)} V/V\`.`,
          },
          {
            stepNumber: 9,
            heading: 'Engineering Interpretation',
            explanation: `Because \`gm\` is directly proportional to \`ICQ\`, higher DC bias current increases transconductance and gain magnitude but proportionally lowers \`rπ\` (reducing input resistance). The negative sign confirms the 180° phase inversion characteristic of the common-emitter configuration.`,
          },
        ],
        finalAnswers: [
          { label: 'ICQ', value: fmtMa(dc.ic) },
          { label: 'gm', value: fmtMs(ac.gm) },
          { label: 'rπ', value: fmtOhm(ac.rPi) },
          { label: 'Av (unloaded)', value: `${ac.avMid.toFixed(1)} V/V` },
        ],
        interpretation: `A fully bypassed CE stage achieves high midband voltage gain (\`${ac.avMid.toFixed(1)} V/V\`) with 180° phase inversion, at the cost of a relatively low transistor input resistance \`rπ = ${fmtOhm(ac.rPi)}\` and direct sensitivity to \`ICQ\` and temperature through \`VT\`.`,
        answerChecks: [
          { id: 'gm', label: 'Transconductance gm', symbol: 'gm', unit: 'mS', expected: roundTo(ac.gm * 1e3, 2), relTol: 0.04, absTol: 1.5 },
          { id: 'rpi', label: 'Base-emitter resistance rπ', symbol: 'rπ', unit: 'kΩ', expected: roundTo(ac.rPi / 1e3, 2), relTol: 0.04, absTol: 0.08 },
          { id: 'av', label: 'Unloaded voltage gain Av', symbol: 'Av', unit: 'V/V', expected: roundTo(ac.avMid, 1), relTol: 0.04, absTol: 3, checkSign: true },
        ],
        variantSeed: seed,
      };
    }

    // ------------------------------------------------------------------------
    // L3-P2: Input Resistance (Rib vs Rin) and Output Resistance (Rout)
    // ------------------------------------------------------------------------
    case 1: {
      const v = pickVariant(
        [
          { vcc: 12, r1: 22000, r2: 4700, rc: 2200, re: 1000, beta: 100 },
          { vcc: 15, r1: 33000, r2: 6800, rc: 3300, re: 1200, beta: 120 },
          { vcc: 12, r1: 18000, r2: 3900, rc: 1800, re: 820, beta: 90 },
        ],
        seed
      );
      const dc = solveDcExact({ ...v, vbe: 0.7 });
      const ac = solveAcSmallSignal({
        dc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        reTotal: v.re,
        reUnbypassed: 0,
        beta: v.beta,
        vt: 0.025,
      });

      const circuit: CircuitConfig = {
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: v.re,
        beta: v.beta,
        vbe: 0.7,
        vt: 0.025,
        hasCapacitors: true,
        hasCeBypass: true,
      };

      return {
        id: `t15-l3-p2-s${seed}`,
        level: 3,
        numberInLevel: num,
        conceptTag: 'Input & Output Resistance (Rib vs Rin, Rout)',
        title: 'Transistor Input Resistance (Rib), Amplifier Input Resistance (Rin), and Output Resistance (Rout)',
        statement: `For the bypassed RC-coupled CE amplifier with \`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\` (bypassed by \`CE\`), and \`β = ${v.beta}\` (Early effect neglected, \`ro = ∞\`), calculate: (a) transistor input resistance \`Rib\` looking into the base, (b) total amplifier input resistance \`Rin\`, (c) output resistance \`Rout\`, and (d) unloaded midband gain \`Av\`.`,
        givenData: [
          { label: 'VCC', value: fmtV(v.vcc, 0) },
          { label: 'R1 / R2', value: `${fmtOhm(v.r1)} / ${fmtOhm(v.r2)}` },
          { label: 'RC / RE', value: `${fmtOhm(v.rc)} / ${fmtOhm(v.re)} (CE connected)` },
          { label: 'β', value: `${v.beta}` },
          { label: 'Early Voltage VA', value: '∞ (ro neglected)' },
        ],
        requiredQuantities: [
          'Transistor base input resistance `Rib` (kΩ)',
          'Total amplifier input resistance `Rin = R1 ∥ R2 ∥ Rib` (kΩ)',
          'Amplifier output resistance `Rout` (kΩ)',
          'Unloaded midband voltage gain `Av` (V/V)',
        ],
        assumptions: [
          'Active-region silicon BJT with `VBE = 0.7 V` and `VT = 25 mV`.',
          'All capacitors act as ideal midband AC short circuits; `CE` places the emitter at AC ground.',
          'Early effect is neglected (`ro = ∞`), so `Rout = RC`.',
        ],
        keyFormulas: [
          'RB = R1 ∥ R2   |   Rib = rπ (when emitter is bypassed)',
          'Rin = R1 ∥ R2 ∥ Rib = RB ∥ rπ',
          'Rout = RC ∥ ro = RC   (for ro → ∞)',
          'Av = −gm · RC',
        ],
        hint: 'Do not confuse `Rib` (resistance looking directly into the transistor base, equal to `rπ` when bypassed) with total amplifier input resistance `Rin = R1 ∥ R2 ∥ Rib`.',
        circuit,
        primaryDiagram: 'full-rc-coupled',
        primaryDiagramTitle: 'Bypassed RC-Coupled CE Amplifier Schematic',
        secondaryDiagrams: [
          { kind: 'ac-equivalent', title: 'Midband AC Equivalent Circuit' },
          { kind: 'hybrid-pi', title: 'Hybrid-π Equivalent Showing Rib vs Total Rin' },
        ],
        steps: [
          {
            stepNumber: 1,
            heading: 'Given Data',
            explanation: `\`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\` (fully bypassed), \`β = ${v.beta}\`, \`VT = 25 mV\`, \`ro = ∞\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Required Parameters',
            explanation: 'Find transistor input resistance `Rib`, total amplifier input resistance `Rin`, amplifier output resistance `Rout`, and unloaded midband gain `Av`.',
          },
          {
            stepNumber: 3,
            heading: 'Original Circuit Diagram',
            explanation: 'Original voltage-divider biased CE stage with input/output coupling capacitors and emitter bypass capacitor `CE`.',
            diagram: 'full-rc-coupled',
          },
          {
            stepNumber: 4,
            heading: 'AC Equivalent Circuit',
            explanation: 'In the midband AC equivalent, `R1` and `R2` connect from base to AC ground in parallel with the BJT base-emitter junction.',
            diagram: 'ac-equivalent',
          },
          {
            stepNumber: 5,
            heading: 'Relevant Small-Signal Equations',
            formula: 'Rib = rπ   |   Rin = RB ∥ Rib = R1 ∥ R2 ∥ rπ   |   Rout = RC   |   Av = −gm · RC',
            explanation: 'Notice on the hybrid-π schematic the clear boundary between `Rib` (to the right of the bias resistors, looking into base B) and `Rin` (at the amplifier input port including `RB = R1 ∥ R2`).',
            diagram: 'hybrid-pi',
          },
          {
            stepNumber: 6,
            heading: 'Step-by-Step Parameter Calculations',
            formula: `ICQ = ${fmtMa(dc.ic)} ⇒ gm = ${fmtMs(ac.gm)},  Rib = rπ = ${fmtOhm(ac.rPi)}`,
            calculation: `RB = ${fmtOhm(v.r1)} ∥ ${fmtOhm(v.r2)} = ${fmtOhm(ac.rB)}  ⇒  Rin = ${fmtOhm(ac.rB)} ∥ ${fmtOhm(ac.rPi)} = ${fmtOhm(ac.rIn)}  |  Rout = ${fmtOhm(ac.rOut)}`,
            explanation: `From DC Thévenin analysis (\`VTh = ${fmtV(dc.vTh)}\`, \`RTh = ${fmtOhm(dc.rTh)}\`), \`ICQ = ${fmtMa(dc.ic)}\`. Thus \`gm = ${fmtMs(ac.gm)}\` and \`Rib = rπ = ${fmtOhm(ac.rPi)}\`. Paralleling with \`RB = ${fmtOhm(ac.rB)}\` lowers the amplifier input resistance to \`Rin = ${fmtOhm(ac.rIn)}\`. With \`ro = ∞\` and test source at output (\`vi = 0 ⇒ gm·vπ = 0\`), \`Rout = RC = ${fmtOhm(ac.rOut)}\`.`,
          },
          {
            stepNumber: 7,
            heading: 'Voltage Gain Calculation',
            formula: `Av = −gm · RC = −(${(ac.gm * 1e3).toFixed(2)} mS)(${fmtOhm(v.rc)}) = ${ac.avMid.toFixed(1)} V/V`,
            explanation: `Because \`RL = ∞\` and \`Rsig = 0\`, the entire collector current flows through \`RC\`, producing \`Av = ${ac.avMid.toFixed(1)} V/V\`.`,
          },
          {
            stepNumber: 8,
            heading: 'Final Answer with Units',
            explanation: `\`Rib = ${fmtOhm(ac.rIb)}\`, \`Rin = ${fmtOhm(ac.rIn)}\`, \`Rout = ${fmtOhm(ac.rOut)}\`, and \`Av = ${ac.avMid.toFixed(1)} V/V\`.`,
          },
          {
            stepNumber: 9,
            heading: 'Engineering Interpretation',
            explanation: `The bias divider \`RB = ${fmtOhm(ac.rB)}\` shunts the base input and reduces total input resistance from \`Rib = ${fmtOhm(ac.rIb)}\` down to \`Rin = ${fmtOhm(ac.rIn)}\`. A stiffer DC divider improves Q-point stability but directly trades off against amplifier input resistance.`,
          },
        ],
        finalAnswers: [
          { label: 'Rib (base)', value: fmtOhm(ac.rIb) },
          { label: 'Rin (total)', value: fmtOhm(ac.rIn) },
          { label: 'Rout', value: fmtOhm(ac.rOut) },
          { label: 'Av', value: `${ac.avMid.toFixed(1)} V/V` },
        ],
        interpretation: `Distinguishing \`Rib = ${fmtOhm(ac.rIb)}\` from \`Rin = ${fmtOhm(ac.rIn)}\` is essential when interfacing with a real signal source: the source sees \`Rin\`, not \`Rib\`, because the voltage-divider resistors \`R1 ∥ R2\` shunt AC input current to ground.`,
        answerChecks: [
          { id: 'rib', label: 'Transistor input resistance Rib', symbol: 'Rib', unit: 'kΩ', expected: roundTo(ac.rIb / 1e3, 2), relTol: 0.04, absTol: 0.08 },
          { id: 'ri', label: 'Total amplifier input resistance Rin', symbol: 'Rin', unit: 'kΩ', expected: roundTo(ac.rIn / 1e3, 2), relTol: 0.04, absTol: 0.08 },
          { id: 'ro', label: 'Output resistance Rout', symbol: 'Rout', unit: 'kΩ', expected: roundTo(ac.rOut / 1e3, 2), relTol: 0.02, absTol: 0.05 },
        ],
        variantSeed: seed,
      };
    }

    // ------------------------------------------------------------------------
    // L3-P3: Loaded Midband Voltage Gain with RL
    // ------------------------------------------------------------------------
    case 2: {
      const v = pickVariant(
        [
          { vcc: 12, r1: 39000, r2: 8200, rc: 3300, re: 1000, rl: 4700, beta: 100 },
          { vcc: 15, r1: 47000, r2: 10000, rc: 3900, re: 1200, rl: 6800, beta: 120 },
          { vcc: 12, r1: 33000, r2: 6800, rc: 2700, re: 1000, rl: 3300, beta: 110 },
        ],
        seed
      );
      const dc = solveDcExact({ ...v, vbe: 0.7 });
      const ac = solveAcSmallSignal({
        dc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        reTotal: v.re,
        reUnbypassed: 0,
        beta: v.beta,
        rl: v.rl,
        vt: 0.025,
      });
      const avUnloaded = -ac.gm * v.rc;

      const circuit: CircuitConfig = {
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: v.re,
        rl: v.rl,
        beta: v.beta,
        vbe: 0.7,
        vt: 0.025,
        hasCapacitors: true,
        hasCeBypass: true,
      };

      const acWave = {
        viPeakMv: 5,
        avPrimary: ac.avMid,
        primaryLabel: `Loaded Output (RL = ${fmtOhm(v.rl)}, Av = ${ac.avMid.toFixed(1)})`,
        avSecondary: avUnloaded,
        secondaryLabel: `Unloaded Output (RL = ∞, Av0 = ${avUnloaded.toFixed(1)})`,
        title: 'Output Loading Effect: Loaded vs Unloaded Midband Output',
      };

      return {
        id: `t15-l3-p3-s${seed}`,
        level: 3,
        numberInLevel: num,
        conceptTag: 'Loaded Midband Voltage Gain',
        title: 'Midband Voltage Gain with External Load Resistor RL',
        statement: `An RC-coupled CE amplifier (\`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\` bypassed by \`CE\`, \`β = ${v.beta}\`) drives an external load resistor \`RL = ${fmtOhm(v.rl)}\` through coupling capacitor \`C2\`. Neglecting Early effect (\`ro = ∞\`) and source resistance (\`Rsig = 0\`), determine the effective AC load \`R'L = RC ∥ RL\`, loaded midband voltage gain \`Avmid\`, and percentage gain drop relative to the unloaded gain.`,
        givenData: [
          { label: 'VCC', value: fmtV(v.vcc, 0) },
          { label: 'R1 / R2', value: `${fmtOhm(v.r1)} / ${fmtOhm(v.r2)}` },
          { label: 'RC / RE', value: `${fmtOhm(v.rc)} / ${fmtOhm(v.re)} (CE bypassed)` },
          { label: 'Load RL', value: fmtOhm(v.rl) },
          { label: 'β', value: `${v.beta} (ro = ∞, Rsig = 0)` },
        ],
        requiredQuantities: [
          'Effective AC collector load `R\'L = RC ∥ RL` (kΩ)',
          'Transconductance `gm` (mS)',
          'Loaded midband voltage gain `Avmid = −gm(RC ∥ RL)` (V/V)',
          'Unloaded gain `Av0` and loading reduction (%)',
        ],
        assumptions: [
          'Silicon BJT in active region (`VBE = 0.7 V`, `VT = 25 mV`).',
          'Coupling capacitor `C2` blocks DC from `RL` (so `RL` does NOT alter the DC Q-point) but shorts `RL` to the collector at midband AC.',
          'Early effect neglected (`ro = ∞`), ideal voltage source (`Rsig = 0`).',
        ],
        keyFormulas: [
          "R'L = RC ∥ RL = (RC · RL) / (RC + RL)",
          "Avmid = −gm · R'L = −gm · (RC ∥ RL)",
          'Av0 = −gm · RC   |   Avmid = Av0 · [RL / (RC + RL)]',
        ],
        hint: 'Remember that `C2` isolates `RL` from DC bias, so compute `ICQ` using only `RC` and `RE`. For AC midband, `RC` and `RL` appear in parallel.',
        circuit,
        primaryDiagram: 'full-rc-coupled',
        primaryDiagramTitle: 'Loaded RC-Coupled CE Amplifier with RL',
        secondaryDiagrams: [
          { kind: 'ac-equivalent', title: 'AC Equivalent Circuit (RC ∥ RL)' },
          { kind: 'hybrid-pi', title: 'Hybrid-π Equivalent with Load RL' },
        ],
        acWaveData: acWave,
        steps: [
          {
            stepNumber: 1,
            heading: 'Given Data',
            explanation: `\`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\` (bypassed), \`RL = ${fmtOhm(v.rl)}\`, \`β = ${v.beta}\`, \`Rsig = 0\`, \`ro = ∞\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Required Parameters',
            explanation: 'Calculate the effective AC load `R\'L`, `gm`, loaded midband gain `Avmid`, and comparison with unloaded gain `Av0`.',
          },
          {
            stepNumber: 3,
            heading: 'Original Circuit Diagram',
            explanation: 'Coupling capacitor `C2` connects `RL` to the collector for AC signals while preventing DC load current from disturbing the Q-point.',
            diagram: 'full-rc-coupled',
          },
          {
            stepNumber: 4,
            heading: 'AC Equivalent Circuit',
            explanation: 'At midband, `C2` is a short circuit and `VCC` is AC ground, placing `RC` and `RL` directly in parallel from collector to ground.',
            diagram: 'ac-equivalent',
          },
          {
            stepNumber: 5,
            heading: 'Relevant Small-Signal Equations',
            formula: "R'L = RC ∥ RL   |   gm = ICQ / VT   |   Avmid = −gm · (RC ∥ RL)",
            explanation: 'In the hybrid-π output circuit, current `gm·vπ` divides between `RC` and `RL`, yielding `vo = −gm·vπ·(RC ∥ RL)`.',
            diagram: 'hybrid-pi',
          },
          {
            stepNumber: 6,
            heading: 'Step-by-Step Parameter Calculations',
            formula: `ICQ = ${fmtMa(dc.ic)} ⇒ gm = ${fmtMs(ac.gm)},  rπ = ${fmtOhm(ac.rPi)}`,
            calculation: `R'L = ${fmtOhm(v.rc)} ∥ ${fmtOhm(v.rl)} = ${fmtOhm(ac.rLoadAc)}`,
            explanation: `DC bias gives \`VTh = ${fmtV(dc.vTh)}\`, \`RTh = ${fmtOhm(dc.rTh)}\`, \`ICQ = ${fmtMa(dc.ic)}\`, and \`VCEQ = ${fmtV(dc.vce)}\` (Active). Therefore \`gm = ${fmtMs(ac.gm)}\` and \`R'L = ${fmtOhm(ac.rLoadAc)}\`.`,
          },
          {
            stepNumber: 7,
            heading: 'Voltage Gain Calculation',
            formula: `Avmid = −(${(ac.gm * 1e3).toFixed(2)} mS)(${fmtOhm(ac.rLoadAc)}) = ${ac.avMid.toFixed(1)} V/V`,
            calculation: `Av0 = ${avUnloaded.toFixed(1)} V/V  ⇒  Drop = ${((1 - Math.abs(ac.avMid) / Math.abs(avUnloaded)) * 100).toFixed(1)}%`,
            explanation: `Connecting \`RL = ${fmtOhm(v.rl)}\` reduces gain magnitude from \`${Math.abs(avUnloaded).toFixed(1)}\` down to \`${Math.abs(ac.avMid).toFixed(1)}\` by the output divider factor \`RL / (RC + RL) = ${(v.rl / (v.rc + v.rl)).toFixed(3)}\`.`,
            acWave,
          },
          {
            stepNumber: 8,
            heading: 'Final Answer with Units',
            explanation: `\`R'L = ${fmtOhm(ac.rLoadAc)}\`, \`gm = ${fmtMs(ac.gm)}\`, \`Avmid = ${ac.avMid.toFixed(1)} V/V\` (a \`${((1 - Math.abs(ac.avMid) / Math.abs(avUnloaded)) * 100).toFixed(1)}%\` reduction compared to \`Av0 = ${avUnloaded.toFixed(1)} V/V\`).`,
          },
          {
            stepNumber: 9,
            heading: 'Engineering Interpretation',
            explanation: `Because the CE output resistance \`Rout = RC = ${fmtOhm(v.rc)}\` is comparable to \`RL = ${fmtOhm(v.rl)}\`, substantial gain is lost to output loading. When driving lower-impedance loads, designers either lower \`RC\` (at higher DC current) or add a common-collector buffer stage.`,
          },
        ],
        finalAnswers: [
          { label: "R'L = RC ∥ RL", value: fmtOhm(ac.rLoadAc) },
          { label: 'gm', value: fmtMs(ac.gm) },
          { label: 'Avmid (loaded)', value: `${ac.avMid.toFixed(1)} V/V` },
          { label: 'Gain Reduction', value: `${((1 - Math.abs(ac.avMid) / Math.abs(avUnloaded)) * 100).toFixed(1)}%` },
        ],
        interpretation: `External loading through \`C2\` leaves the DC Q-point untouched while reducing the midband AC gain by \`RL / (RC + RL)\`.`,
        answerChecks: [
          { id: 'rlac', label: "Effective AC load R'L", symbol: "R'L", unit: 'kΩ', expected: roundTo(ac.rLoadAc / 1e3, 2), relTol: 0.03, absTol: 0.05 },
          { id: 'avmid', label: 'Loaded midband gain Avmid', symbol: 'Avmid', unit: 'V/V', expected: roundTo(ac.avMid, 1), relTol: 0.04, absTol: 2.5, checkSign: true },
        ],
        variantSeed: seed,
      };
    }

    // ------------------------------------------------------------------------
    // L3-P4: Overall Voltage Gain Avs with Signal Source Resistance Rsig
    // ------------------------------------------------------------------------
    case 3: {
      const v = pickVariant(
        [
          { vcc: 12, r1: 33000, r2: 6800, rc: 3300, re: 1000, rl: 10000, rsig: 1000, beta: 100 },
          { vcc: 15, r1: 39000, r2: 8200, rc: 3900, re: 1200, rl: 10000, rsig: 600, beta: 120 },
          { vcc: 12, r1: 27000, r2: 5600, rc: 2700, re: 1000, rl: 6800, rsig: 1500, beta: 100 },
        ],
        seed
      );
      const dc = solveDcExact({ ...v, vbe: 0.7 });
      const ac = solveAcSmallSignal({
        dc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        reTotal: v.re,
        reUnbypassed: 0,
        beta: v.beta,
        rl: v.rl,
        rsig: v.rsig,
        vt: 0.025,
      });
      const inputAtten = ac.rIn / (v.rsig + ac.rIn);

      const circuit: CircuitConfig = {
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: v.re,
        rl: v.rl,
        rsig: v.rsig,
        beta: v.beta,
        vbe: 0.7,
        vt: 0.025,
        hasCapacitors: true,
        hasCeBypass: true,
      };

      const acWave = {
        viPeakMv: 10,
        avPrimary: ac.avs,
        primaryLabel: `Overall Output vo / vs (Avs = ${ac.avs.toFixed(1)})`,
        avSecondary: ac.avMid,
        secondaryLabel: `If Rsig = 0 (Av = ${ac.avMid.toFixed(1)})`,
        title: 'Input Source Attenuation: Overall Gain Avs vs Ideal-Source Gain Av',
      };

      return {
        id: `t15-l3-p4-s${seed}`,
        level: 3,
        numberInLevel: num,
        conceptTag: 'Source Resistance & Overall Gain Avs',
        title: 'Overall Voltage Gain (Avs = vo / vs) Including Source Resistance Rsig',
        statement: `A signal source with internal resistance \`Rsig = ${fmtOhm(v.rsig)}\` drives a bypassed RC-coupled CE amplifier (\`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\`, \`RL = ${fmtOhm(v.rl)}\`, \`β = ${v.beta}\`, \`ro = ∞\`). Calculate \`Rin\`, the input voltage divider attenuation \`vi / vs\`, amplifier gain \`Av = vo / vi\`, and overall voltage gain \`Avs = vo / vs\`.`,
        givenData: [
          { label: 'Source Resistance Rsig', value: fmtOhm(v.rsig) },
          { label: 'VCC', value: fmtV(v.vcc, 0) },
          { label: 'R1 / R2', value: `${fmtOhm(v.r1)} / ${fmtOhm(v.r2)}` },
          { label: 'RC / RE / RL', value: `${fmtOhm(v.rc)} / ${fmtOhm(v.re)} (CE) / ${fmtOhm(v.rl)}` },
          { label: 'β', value: `${v.beta} (ro = ∞)` },
        ],
        requiredQuantities: [
          'Total amplifier input resistance `Rin = R1 ∥ R2 ∥ rπ` (kΩ)',
          'Input attenuation factor `vi / vs = Rin / (Rsig + Rin)`',
          'Stage midband gain `Av = vo / vi` (V/V)',
          'Overall voltage gain `Avs = vo / vs` (V/V)',
        ],
        assumptions: [
          'Silicon NPN BJT in active region (`VBE = 0.7 V`, `VT = 25 mV`), Early effect neglected (`ro = ∞`).',
          'Midband capacitors `C1`, `C2`, `CE` act as ideal AC shorts.',
        ],
        keyFormulas: [
          'Rin = R1 ∥ R2 ∥ rπ',
          'vi / vs = Rin / (Rsig + Rin)',
          'Av = vo / vi = −gm · (RC ∥ RL)',
          'Avs = vo / vs = [Rin / (Rsig + Rin)] · Av',
        ],
        hint: 'Only the fraction `Rin / (Rsig + Rin)` of the open-circuit source voltage `vs` reaches the base terminal as `vi`.',
        circuit,
        primaryDiagram: 'full-rc-coupled',
        primaryDiagramTitle: 'RC-Coupled CE Amplifier Driven by Non-Ideal Source Rsig',
        secondaryDiagrams: [
          { kind: 'ac-equivalent', title: 'Midband AC Equivalent with Rsig and RL' },
          { kind: 'hybrid-pi', title: 'Hybrid-π Equivalent with Input Divider (Rsig, Rin)' },
        ],
        acWaveData: acWave,
        steps: [
          {
            stepNumber: 1,
            heading: 'Given Data',
            explanation: `\`VCC = ${v.vcc} V\`, \`Rsig = ${fmtOhm(v.rsig)}\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\` (bypassed), \`RL = ${fmtOhm(v.rl)}\`, \`β = ${v.beta}\`, \`ro = ∞\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Required Parameters',
            explanation: 'Determine `Rin`, input divider factor `vi / vs`, stage voltage gain `Av`, and overall voltage gain `Avs = vo / vs`.',
          },
          {
            stepNumber: 3,
            heading: 'Original Circuit Diagram',
            explanation: 'Complete RC-coupled amplifier including signal source resistance `Rsig` in series with `vs` and load `RL` at the output.',
            diagram: 'full-rc-coupled',
          },
          {
            stepNumber: 4,
            heading: 'AC Equivalent Circuit',
            explanation: 'In midband AC, `Rsig` feeds the parallel combination `R1 ∥ R2 ∥ Rib`, forming an input voltage divider before amplification.',
            diagram: 'ac-equivalent',
          },
          {
            stepNumber: 5,
            heading: 'Relevant Small-Signal Equations',
            formula: 'Rin = RB ∥ rπ   |   vi / vs = Rin / (Rsig + Rin)   |   Avs = (vi / vs) · (−gm · (RC ∥ RL))',
            explanation: 'The hybrid-π network separates the input loading divider from the controlled-source gain stage.',
            diagram: 'hybrid-pi',
          },
          {
            stepNumber: 6,
            heading: 'Step-by-Step Parameter Calculations',
            formula: `ICQ = ${fmtMa(dc.ic)} ⇒ gm = ${fmtMs(ac.gm)},  rπ = ${fmtOhm(ac.rPi)}`,
            calculation: `RB = ${fmtOhm(ac.rB)}  ⇒  Rin = ${fmtOhm(ac.rB)} ∥ ${fmtOhm(ac.rPi)} = ${fmtOhm(ac.rIn)}  ⇒  vi / vs = ${inputAtten.toFixed(3)}`,
            explanation: `DC bias gives \`ICQ = ${fmtMa(dc.ic)}\` and \`VCEQ = ${fmtV(dc.vce)}\`. Therefore \`gm = ${fmtMs(ac.gm)}\`, \`Rib = rπ = ${fmtOhm(ac.rPi)}\`, and \`Rin = ${fmtOhm(ac.rIn)}\`. The source-to-base divider transmits \`${(inputAtten * 100).toFixed(1)}%\` of \`vs\`.`,
          },
          {
            stepNumber: 7,
            heading: 'Voltage Gain Calculation',
            formula: `Av = −(${(ac.gm * 1e3).toFixed(2)} mS)(${fmtOhm(ac.rLoadAc)}) = ${ac.avMid.toFixed(1)} V/V`,
            calculation: `Avs = ${inputAtten.toFixed(3)} × (${ac.avMid.toFixed(1)}) = ${ac.avs.toFixed(1)} V/V`,
            explanation: `Multiplying the input attenuation by the loaded stage gain yields the overall midband voltage gain \`Avs = ${ac.avs.toFixed(1)} V/V\`.`,
            acWave,
          },
          {
            stepNumber: 8,
            heading: 'Final Answer with Units',
            explanation: `\`Rin = ${fmtOhm(ac.rIn)}\`, \`vi / vs = ${inputAtten.toFixed(3)}\`, \`Av = ${ac.avMid.toFixed(1)} V/V\`, and \`Avs = ${ac.avs.toFixed(1)} V/V\`.`,
          },
          {
            stepNumber: 9,
            heading: 'Engineering Interpretation',
            explanation: `A fully bypassed CE amplifier has low \`rπ = ${fmtOhm(ac.rPi)}\`, so \`Rsig = ${fmtOhm(v.rsig)}\` attenuates \`${((1 - inputAtten) * 100).toFixed(1)}%\` of the incoming signal before the transistor even amplifies it. Adding partial emitter degeneration increases \`Rib\` and reduces input loading loss.`,
          },
        ],
        finalAnswers: [
          { label: 'Rin', value: fmtOhm(ac.rIn) },
          { label: 'vi / vs', value: inputAtten.toFixed(3) },
          { label: 'Av = vo / vi', value: `${ac.avMid.toFixed(1)} V/V` },
          { label: 'Avs = vo / vs', value: `${ac.avs.toFixed(1)} V/V` },
        ],
        interpretation: `Input loading from \`Rsig\` cuts the overall gain from \`${ac.avMid.toFixed(1)} V/V\` to \`${ac.avs.toFixed(1)} V/V\`; matching \`Rin ≫ Rsig\` is essential for weak sensors.`,
        answerChecks: [
          { id: 'ri', label: 'Amplifier input resistance Rin', symbol: 'Rin', unit: 'kΩ', expected: roundTo(ac.rIn / 1e3, 2), relTol: 0.04, absTol: 0.08 },
          { id: 'av', label: 'Stage gain Av', symbol: 'Av', unit: 'V/V', expected: roundTo(ac.avMid, 1), relTol: 0.04, absTol: 2.5, checkSign: true },
          { id: 'avs', label: 'Overall gain Avs', symbol: 'Avs', unit: 'V/V', expected: roundTo(ac.avs, 1), relTol: 0.04, absTol: 2.5, checkSign: true },
        ],
        variantSeed: seed,
      };
    }

    // ------------------------------------------------------------------------
    // L3-P5: Unbypassed Emitter Resistor RE (No CE)
    // ------------------------------------------------------------------------
    case 4: {
      const v = pickVariant(
        [
          { vcc: 15, r1: 47000, r2: 10000, rc: 3900, re: 1000, rl: 10000, beta: 100 },
          { vcc: 12, r1: 39000, r2: 8200, rc: 3300, re: 820, rl: 6800, beta: 120 },
          { vcc: 15, r1: 56000, r2: 12000, rc: 4700, re: 1200, rl: 12000, beta: 110 },
        ],
        seed
      );
      const dc = solveDcExact({ ...v, vbe: 0.7 });
      const ac = solveAcSmallSignal({
        dc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        reTotal: v.re,
        reUnbypassed: v.re,
        beta: v.beta,
        rl: v.rl,
        vt: 0.025,
      });
      const avApprox = -ac.rLoadAc / v.re;

      const circuit: CircuitConfig = {
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: v.re,
        rl: v.rl,
        beta: v.beta,
        vbe: 0.7,
        vt: 0.025,
        hasCapacitors: true,
        hasCeBypass: false,
      };

      const acWave = {
        viPeakMv: 100,
        avPrimary: ac.avMid,
        primaryLabel: `Unbypassed Output (Av = ${ac.avMid.toFixed(2)} V/V)`,
        title: 'Unbypassed CE Stage Small-Signal Waveform (vi = 100 mV peak)',
      };

      return {
        id: `t15-l3-p5-s${seed}`,
        level: 3,
        numberInLevel: num,
        conceptTag: 'Unbypassed Emitter Degeneration',
        title: 'Small-Signal Analysis Without Emitter Bypass Capacitor (Unbypassed RE)',
        statement: `Consider an RC-coupled CE amplifier with \`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\` (no emitter bypass capacitor \`CE\`), \`RL = ${fmtOhm(v.rl)}\`, and \`β = ${v.beta}\`. Neglecting Early effect (\`ro = ∞\`) and source resistance (\`Rsig = 0\`), determine \`Rib\`, \`Rin\`, \`Rout\`, and the exact small-signal voltage gain \`Av\`. Compare \`Av\` with the quick resistor-ratio estimate \`−(RC ∥ RL) / RE\`.`,
        givenData: [
          { label: 'VCC', value: fmtV(v.vcc, 0) },
          { label: 'R1 / R2', value: `${fmtOhm(v.r1)} / ${fmtOhm(v.r2)}` },
          { label: 'RC / RE', value: `${fmtOhm(v.rc)} / ${fmtOhm(v.re)} (unbypassed)` },
          { label: 'Load RL', value: fmtOhm(v.rl) },
          { label: 'β', value: `${v.beta} (CE omitted, ro = ∞)` },
        ],
        requiredQuantities: [
          'Transistor input resistance `Rib = rπ + (β + 1)RE` (kΩ)',
          'Total amplifier input resistance `Rin = R1 ∥ R2 ∥ Rib` (kΩ)',
          'Output resistance `Rout` (kΩ)',
          'Exact midband voltage gain `Av` (V/V) vs approximation `−R\'L / RE`',
        ],
        assumptions: [
          'Silicon BJT in active region (`VBE = 0.7 V`, `VT = 25 mV`), Early effect neglected (`ro = ∞`).',
          'Because `CE` is omitted, `RE` remains in the AC emitter path, providing local series-series negative feedback.',
        ],
        keyFormulas: [
          'Rib = rπ + (β + 1)·RE',
          'Rin = R1 ∥ R2 ∥ Rib',
          'Av = −[β · (RC ∥ RL)] / [rπ + (β + 1)·RE] ≈ −(RC ∥ RL) / (re + RE)',
        ],
        hint: 'When `RE` is unbypassed, the emitter current `(β+1)·ib` flows through `RE`, reflecting `(β+1)·RE` into the base input resistance `Rib` and stabilizing gain near `−(RC ∥ RL) / RE`.',
        circuit,
        primaryDiagram: 'full-rc-coupled',
        primaryDiagramTitle: 'Unbypassed RC-Coupled CE Amplifier (No CE)',
        secondaryDiagrams: [
          { kind: 'ac-equivalent', title: 'AC Equivalent Circuit with Unbypassed RE' },
          { kind: 'hybrid-pi', title: 'Hybrid-π Model Including Emitter Resistor RE' },
        ],
        acWaveData: acWave,
        steps: [
          {
            stepNumber: 1,
            heading: 'Given Data',
            explanation: `\`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\` (unbypassed), \`RL = ${fmtOhm(v.rl)}\`, \`β = ${v.beta}\`, \`ro = ∞\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Required Parameters',
            explanation: 'Calculate `Rib`, `Rin`, `Rout`, exact `Av`, and compare against the approximate formula `−(RC ∥ RL) / RE`.',
          },
          {
            stepNumber: 3,
            heading: 'Original Circuit Diagram',
            explanation: 'Standard RC-coupled CE amplifier without `CE`; `RE` now participates in both DC bias stabilization and AC small-signal feedback.',
            diagram: 'full-rc-coupled',
          },
          {
            stepNumber: 4,
            heading: 'AC Equivalent Circuit',
            explanation: 'Unlike a bypassed stage, the emitter node is NOT grounded for AC; `RE` stays between emitter and AC ground.',
            diagram: 'ac-equivalent',
          },
          {
            stepNumber: 5,
            heading: 'Relevant Small-Signal Equations',
            formula: 'Rib = rπ + (β + 1)·RE   |   Av = −β·(RC ∥ RL) / [rπ + (β + 1)·RE]',
            explanation: 'Writing KVL around the base-emitter loop: `vi = ib·rπ + (β+1)·ib·RE`, which immediately yields `Rib = vi / ib = rπ + (β+1)·RE`.',
            diagram: 'hybrid-pi',
          },
          {
            stepNumber: 6,
            heading: 'Step-by-Step Parameter Calculations',
            formula: `ICQ = ${fmtMa(dc.ic)} ⇒ gm = ${fmtMs(ac.gm)},  rπ = ${fmtOhm(ac.rPi)},  re = ${fmtOhm(ac.reSmall)}`,
            calculation: `Rib = ${fmtOhm(ac.rPi)} + ${v.beta + 1}·(${fmtOhm(v.re)}) = ${fmtOhm(ac.rIb)}  ⇒  Rin = ${fmtOhm(ac.rB)} ∥ ${fmtOhm(ac.rIb)} = ${fmtOhm(ac.rIn)}  |  Rout = ${fmtOhm(ac.rOut)}`,
            explanation: `Emitter degeneration boosts \`Rib\` to \`${fmtOhm(ac.rIb)}\`—more than \`${Math.round(ac.rIb / ac.rPi)}×\` larger than \`rπ\`. Now \`RB = ${fmtOhm(ac.rB)}\` is much smaller than \`Rib\`, so \`RB\` dominates \`Rin = ${fmtOhm(ac.rIn)}\`.`,
          },
          {
            stepNumber: 7,
            heading: 'Voltage Gain Calculation',
            formula: `Av = −(${v.beta})(${fmtOhm(ac.rLoadAc)}) / (${fmtOhm(ac.rIb)}) = ${ac.avMid.toFixed(2)} V/V`,
            calculation: `Approx: Av ≈ −(RC ∥ RL) / RE = −${fmtOhm(ac.rLoadAc)} / ${fmtOhm(v.re)} = ${avApprox.toFixed(2)} V/V`,
            explanation: `The exact hybrid-π gain \`${ac.avMid.toFixed(2)} V/V\` matches the simple resistor ratio \`${avApprox.toFixed(2)} V/V\` within \`${(Math.abs((ac.avMid - avApprox) / ac.avMid) * 100).toFixed(1)}%\`, proving how strongly \`RE\` desensitizes gain from \`β\` and \`gm\`.`,
            acWave,
          },
          {
            stepNumber: 8,
            heading: 'Final Answer with Units',
            explanation: `\`Rib = ${fmtOhm(ac.rIb)}\`, \`Rin = ${fmtOhm(ac.rIn)}\`, \`Rout = ${fmtOhm(ac.rOut)}\`, and \`Av = ${ac.avMid.toFixed(2)} V/V\`.`,
          },
          {
            stepNumber: 9,
            heading: 'Engineering Interpretation',
            explanation: `Leaving \`RE\` unbypassed sacrifices large voltage gain in exchange for three major engineering benefits: much higher \`Rib\`, predictable gain set primarily by external resistors \`(RC ∥ RL)/RE\`, and dramatically improved linearity (larger distortion-free input swing).`,
          },
        ],
        finalAnswers: [
          { label: 'Rib (base)', value: fmtOhm(ac.rIb) },
          { label: 'Rin (total)', value: fmtOhm(ac.rIn) },
          { label: 'Rout', value: fmtOhm(ac.rOut) },
          { label: 'Av (exact)', value: `${ac.avMid.toFixed(2)} V/V` },
        ],
        interpretation: `Unbypassed emitter degeneration raises \`Rib\` to \`${fmtOhm(ac.rIb)}\` and locks the gain at \`${ac.avMid.toFixed(2)} V/V\`, nearly independent of transistor \`β\`.`,
        answerChecks: [
          { id: 'rib', label: 'Transistor base input resistance Rib', symbol: 'Rib', unit: 'kΩ', expected: roundTo(ac.rIb / 1e3, 1), relTol: 0.04, absTol: 1.5 },
          { id: 'ri', label: 'Total amplifier input resistance Rin', symbol: 'Rin', unit: 'kΩ', expected: roundTo(ac.rIn / 1e3, 2), relTol: 0.04, absTol: 0.15 },
          { id: 'av', label: 'Exact voltage gain Av', symbol: 'Av', unit: 'V/V', expected: roundTo(ac.avMid, 2), relTol: 0.04, absTol: 0.12, checkSign: true },
        ],
        variantSeed: seed,
      };
    }

    // ------------------------------------------------------------------------
    // L3-P6: Direct Comparison With vs Without Emitter Bypass Capacitor CE
    // ------------------------------------------------------------------------
    case 5: {
      const v = pickVariant(
        [
          { vcc: 12, r1: 33000, r2: 6800, rc: 2700, re: 1000, rl: 5600, beta: 100 },
          { vcc: 15, r1: 47000, r2: 10000, rc: 3300, re: 1000, rl: 6800, beta: 120 },
          { vcc: 12, r1: 39000, r2: 8200, rc: 3000, re: 1200, rl: 6000, beta: 100 },
        ],
        seed
      );
      const dc = solveDcExact({ ...v, vbe: 0.7 });
      const acByp = solveAcSmallSignal({
        dc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        reTotal: v.re,
        reUnbypassed: 0,
        beta: v.beta,
        rl: v.rl,
        vt: 0.025,
      });
      const gainRatio = Math.abs(acByp.avBypassed / acByp.avUnbypassed);
      const riRatio = acByp.rInUnbypassed / acByp.rInBypassed;

      const circuit: CircuitConfig = {
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: v.re,
        rl: v.rl,
        beta: v.beta,
        vbe: 0.7,
        vt: 0.025,
        hasCapacitors: true,
        hasCeBypass: true,
      };

      const acWave = {
        viPeakMv: 10,
        avPrimary: acByp.avBypassed,
        primaryLabel: `With CE Bypassed (Av = ${acByp.avBypassed.toFixed(1)} V/V)`,
        avSecondary: acByp.avUnbypassed,
        secondaryLabel: `Without CE Unbypassed (Av = ${acByp.avUnbypassed.toFixed(2)} V/V)`,
        title: 'Effect of Emitter Bypass Capacitor CE on Midband Output Amplitude',
      };

      return {
        id: `t15-l3-p6-s${seed}`,
        level: 3,
        numberInLevel: num,
        conceptTag: 'Bypassed vs Unbypassed Comparison',
        title: 'Effect of Emitter Bypass Capacitor CE: Gain and Input Resistance Trade-Off',
        statement: `An RC-coupled CE amplifier has \`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\`, \`RL = ${fmtOhm(v.rl)}\`, and \`β = ${v.beta}\` (\`ro = ∞\`, \`Rsig = 0\`). Compare its midband voltage gain and total input resistance in two cases: (a) with emitter bypass capacitor \`CE\` connected across \`RE\`, and (b) with \`CE\` removed.`,
        givenData: [
          { label: 'VCC', value: fmtV(v.vcc, 0) },
          { label: 'R1 / R2', value: `${fmtOhm(v.r1)} / ${fmtOhm(v.r2)}` },
          { label: 'RC / RE / RL', value: `${fmtOhm(v.rc)} / ${fmtOhm(v.re)} / ${fmtOhm(v.rl)}` },
          { label: 'β', value: `${v.beta} (ro = ∞)` },
          { label: 'Test Cases', value: 'Case (a): CE connected  |  Case (b): CE removed' },
        ],
        requiredQuantities: [
          'Midband voltage gain with `CE` connected (`Av(byp)`)',
          'Midband voltage gain with `CE` removed (`Av(unb)`)',
          'Total input resistance in both cases (`Rin(byp)` vs `Rin(unb)`)',
          'Gain ratio `|Av(byp) / Av(unb)|`',
        ],
        assumptions: [
          'Removing `CE` does NOT change the DC Q-point because capacitors are open circuits at DC.',
          'Active-region silicon BJT (`VBE = 0.7 V`, `VT = 25 mV`, `ro = ∞`).',
        ],
        keyFormulas: [
          'With CE:    Av(byp) = −gm·(RC ∥ RL),     Rin(byp) = RB ∥ rπ',
          'Without CE: Av(unb) = −β·(RC ∥ RL) / [rπ + (β+1)RE],  Rin(unb) = RB ∥ [rπ + (β+1)RE]',
          'Gain factor: |Av(byp) / Av(unb)| = 1 + gm·((β+1)/β)·RE ≈ 1 + gm·RE',
        ],
        hint: 'Notice that `ICQ`, `gm`, and `rπ` are identical in both cases because `CE` only affects the AC path.',
        circuit,
        primaryDiagram: 'full-rc-coupled',
        primaryDiagramTitle: 'RC-Coupled CE Amplifier (Evaluating Effect of CE)',
        secondaryDiagrams: [
          { kind: 'ac-equivalent', title: 'AC Equivalent Circuit (Bypassed Mode)' },
          { kind: 'hybrid-pi', title: 'Hybrid-π Equivalent Circuit' },
        ],
        acWaveData: acWave,
        steps: [
          {
            stepNumber: 1,
            heading: 'Given Data',
            explanation: `\`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\`, \`RL = ${fmtOhm(v.rl)}\`, \`β = ${v.beta}\`, \`ro = ∞\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Required Parameters',
            explanation: 'Compare `Av(byp)` vs `Av(unb)` and `Rin(byp)` vs `Rin(unb)` with and without `CE`.',
          },
          {
            stepNumber: 3,
            heading: 'Original Circuit Diagram',
            explanation: 'Complete RC-coupled stage showing `CE` in parallel with `RE`. At DC, `CE` is an open circuit in both cases.',
            diagram: 'full-rc-coupled',
          },
          {
            stepNumber: 4,
            heading: 'AC Equivalent Circuit',
            explanation: 'With `CE` connected, `RE` is shorted out at midband AC; removing `CE` leaves `RE` in series with the emitter.',
            diagram: 'ac-equivalent',
          },
          {
            stepNumber: 5,
            heading: 'Relevant Small-Signal Equations',
            formula: 'Av(byp) = −gm·R\'L   |   Av(unb) = −β·R\'L / [rπ + (β+1)RE]   |   Ratio ≈ 1 + gm·RE',
            explanation: 'Both cases share the exact same hybrid-π parameters `gm` and `rπ` derived from the unchanged DC operating point.',
            diagram: 'hybrid-pi',
          },
          {
            stepNumber: 6,
            heading: 'Step-by-Step Parameter Calculations',
            formula: `ICQ = ${fmtMa(dc.ic)} ⇒ gm = ${fmtMs(acByp.gm)},  rπ = ${fmtOhm(acByp.rPi)},  R'L = ${fmtOhm(acByp.rLoadAc)}`,
            calculation: `Rin(byp) = ${fmtOhm(acByp.rB)} ∥ ${fmtOhm(acByp.rPi)} = ${fmtOhm(acByp.rInBypassed)}   vs.   Rin(unb) = ${fmtOhm(acByp.rB)} ∥ ${fmtOhm(acByp.rPi + (v.beta + 1) * v.re)} = ${fmtOhm(acByp.rInUnbypassed)}`,
            explanation: `Removing \`CE\` increases total amplifier input resistance by a factor of \`${riRatio.toFixed(2)}×\` (from \`${fmtOhm(acByp.rInBypassed)}\` to \`${fmtOhm(acByp.rInUnbypassed)}\`).`,
          },
          {
            stepNumber: 7,
            heading: 'Voltage Gain Calculation',
            formula: `Av(byp) = ${acByp.avBypassed.toFixed(1)} V/V   |   Av(unb) = ${acByp.avUnbypassed.toFixed(2)} V/V`,
            calculation: `|Av(byp) / Av(unb)| = ${gainRatio.toFixed(1)}×  (${(20 * Math.log10(gainRatio)).toFixed(1)} dB difference)`,
            explanation: `Connecting \`CE\` multiplies voltage gain magnitude by \`${gainRatio.toFixed(1)}×\` (\`+${(20 * Math.log10(gainRatio)).toFixed(1)} dB\`), as clearly visible in the dual-trace output comparison below.`,
            acWave,
          },
          {
            stepNumber: 8,
            heading: 'Final Answer with Units',
            explanation: `With \`CE\`: \`Av(byp) = ${acByp.avBypassed.toFixed(1)} V/V\`, \`Rin(byp) = ${fmtOhm(acByp.rInBypassed)}\`. Without \`CE\`: \`Av(unb) = ${acByp.avUnbypassed.toFixed(2)} V/V\`, \`Rin(unb) = ${fmtOhm(acByp.rInUnbypassed)}\`. Gain ratio = \`${gainRatio.toFixed(1)}×\`.`,
          },
          {
            stepNumber: 9,
            heading: 'Engineering Interpretation',
            explanation: `This is the classic CE amplifier trade-off: bypassing \`RE\` maximizes voltage gain (\`${acByp.avBypassed.toFixed(1)} V/V\`), while leaving \`RE\` unbypassed maximizes input resistance (\`${fmtOhm(acByp.rInUnbypassed)}\`), gain stability, and linearity. Partial bypassing (\`RE = RE1 + RE2\`) bridges both extremes.`,
          },
        ],
        finalAnswers: [
          { label: 'Av (with CE)', value: `${acByp.avBypassed.toFixed(1)} V/V` },
          { label: 'Av (without CE)', value: `${acByp.avUnbypassed.toFixed(2)} V/V` },
          { label: 'Rin (with CE)', value: fmtOhm(acByp.rInBypassed) },
          { label: 'Rin (without CE)', value: fmtOhm(acByp.rInUnbypassed) },
        ],
        interpretation: `Emitter bypassing boosts voltage gain by \`${gainRatio.toFixed(1)}×\` while dropping input resistance by \`${riRatio.toFixed(2)}×\`, all without altering the DC operating point.`,
        answerChecks: [
          { id: 'avbyp', label: 'Bypassed gain Av(byp)', symbol: 'Av(byp)', unit: 'V/V', expected: roundTo(acByp.avBypassed, 1), relTol: 0.04, absTol: 2.5, checkSign: true },
          { id: 'avunb', label: 'Unbypassed gain Av(unb)', symbol: 'Av(unb)', unit: 'V/V', expected: roundTo(acByp.avUnbypassed, 2), relTol: 0.04, absTol: 0.12, checkSign: true },
          { id: 'riunb', label: 'Unbypassed input resistance Rin(unb)', symbol: 'Rin(unb)', unit: 'kΩ', expected: roundTo(acByp.rInUnbypassed / 1e3, 2), relTol: 0.04, absTol: 0.15 },
        ],
        variantSeed: seed,
      };
    }

    // ------------------------------------------------------------------------
    // L3-P7: Partially Bypassed Emitter (RE = RE1 + RE2, CE across RE2)
    // ------------------------------------------------------------------------
    case 6: {
      const v = pickVariant(
        [
          { vcc: 12, r1: 39000, r2: 8200, rc: 3300, re1: 150, re2: 820, rl: 10000, beta: 100 },
          { vcc: 15, r1: 47000, r2: 10000, rc: 3900, re1: 180, re2: 1000, rl: 12000, beta: 120 },
          { vcc: 12, r1: 33000, r2: 6800, rc: 2700, re1: 100, re2: 910, rl: 6800, beta: 100 },
        ],
        seed
      );
      const reTotal = v.re1 + v.re2;
      const dc = solveDcExact({
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: reTotal,
        beta: v.beta,
        vbe: 0.7,
      });
      const ac = solveAcSmallSignal({
        dc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        reTotal,
        reUnbypassed: v.re1,
        beta: v.beta,
        rl: v.rl,
        vt: 0.025,
      });

      const circuit: CircuitConfig = {
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: reTotal,
        re1: v.re1,
        re2: v.re2,
        rl: v.rl,
        beta: v.beta,
        vbe: 0.7,
        vt: 0.025,
        hasCapacitors: true,
        hasCeBypass: true,
      };

      const acWave = {
        viPeakMv: 25,
        avPrimary: ac.avMid,
        primaryLabel: `Partially Bypassed (RE1 = ${fmtOhm(v.re1)}, Av = ${ac.avMid.toFixed(1)} V/V)`,
        title: 'Partially Bypassed CE Amplifier Midband Waveform',
      };

      return {
        id: `t15-l3-p7-s${seed}`,
        level: 3,
        numberInLevel: num,
        conceptTag: 'Partially Bypassed Emitter (RE1 + RE2)',
        title: 'Small-Signal Analysis of a Partially Bypassed (Split-Emitter) CE Amplifier',
        statement: `To stabilize gain without losing too much amplification, an RC-coupled CE amplifier splits its emitter resistance into \`RE1 = ${fmtOhm(v.re1)}\` (unbypassed) and \`RE2 = ${fmtOhm(v.re2)}\` (bypassed by \`CE\`). Given \`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RL = ${fmtOhm(v.rl)}\`, and \`β = ${v.beta}\` (\`ro = ∞\`, \`Rsig = 0\`), determine \`ICQ\`, \`Rib\`, \`Rin\`, and midband voltage gain \`Av\`.`,
        givenData: [
          { label: 'VCC', value: fmtV(v.vcc, 0) },
          { label: 'R1 / R2', value: `${fmtOhm(v.r1)} / ${fmtOhm(v.r2)}` },
          { label: 'RE1 (AC) / RE2 (bypassed)', value: `${fmtOhm(v.re1)} / ${fmtOhm(v.re2)} (RE,DC = ${fmtOhm(reTotal)})` },
          { label: 'RC / RL', value: `${fmtOhm(v.rc)} / ${fmtOhm(v.rl)}` },
          { label: 'β', value: `${v.beta} (ro = ∞)` },
        ],
        requiredQuantities: [
          'DC collector current `ICQ` using `RE,DC = RE1 + RE2` (mA)',
          'Transistor input resistance `Rib = rπ + (β + 1)RE1` (kΩ)',
          'Total amplifier input resistance `Rin = R1 ∥ R2 ∥ Rib` (kΩ)',
          'Midband voltage gain `Av` (V/V)',
        ],
        assumptions: [
          'At DC, `CE` is open so total DC emitter resistance is `RE = RE1 + RE2`.',
          'At midband AC, `CE` shorts out `RE2`, leaving only `RE1` in the AC emitter path.',
          'Silicon BJT in active region (`VBE = 0.7 V`, `VT = 25 mV`, `ro = ∞`).',
        ],
        keyFormulas: [
          'RE,DC = RE1 + RE2   (for Q-point analysis)',
          'Rib = rπ + (β + 1)·RE1   |   Rin = R1 ∥ R2 ∥ Rib',
          'Av = −β · (RC ∥ RL) / [rπ + (β + 1)·RE1] ≈ −(RC ∥ RL) / (re + RE1)',
        ],
        hint: 'Use `RE1 + RE2` for DC bias, then use ONLY `RE1` in the AC hybrid-π equations.',
        circuit,
        primaryDiagram: 'full-rc-coupled',
        primaryDiagramTitle: 'Partially Bypassed (Split-Emitter) RC-Coupled CE Amplifier',
        secondaryDiagrams: [
          { kind: 'ac-equivalent', title: 'AC Equivalent Circuit (Only RE1 Remains)' },
          { kind: 'hybrid-pi', title: 'Hybrid-π Model with Unbypassed RE1' },
        ],
        acWaveData: acWave,
        steps: [
          {
            stepNumber: 1,
            heading: 'Given Data',
            explanation: `\`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE1 = ${fmtOhm(v.re1)}\`, \`RE2 = ${fmtOhm(v.re2)}\` (bypassed by \`CE\`), \`RL = ${fmtOhm(v.rl)}\`, \`β = ${v.beta}\`, \`ro = ∞\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Required Parameters',
            explanation: 'Determine `ICQ`, `Rib`, `Rin`, and midband voltage gain `Av`.',
          },
          {
            stepNumber: 3,
            heading: 'Original Circuit Diagram',
            explanation: 'Split-emitter topology: `RE1` stays unbypassed for controlled AC feedback while `CE` shunts `RE2` to AC ground.',
            diagram: 'full-rc-coupled',
          },
          {
            stepNumber: 4,
            heading: 'AC Equivalent Circuit',
            explanation: 'Because `CE` bypasses `RE2`, only `RE1` appears between the emitter and AC ground.',
            diagram: 'ac-equivalent',
          },
          {
            stepNumber: 5,
            heading: 'Relevant Small-Signal Equations',
            formula: 'Rib = rπ + (β + 1)·RE1   |   Rin = RB ∥ Rib   |   Av = −β·(RC ∥ RL) / Rib',
            explanation: 'The hybrid-π model matches the unbypassed case, with `RE` replaced specifically by `RE1`.',
            diagram: 'hybrid-pi',
          },
          {
            stepNumber: 6,
            heading: 'Step-by-Step Parameter Calculations',
            formula: `RE,DC = ${fmtOhm(reTotal)} ⇒ ICQ = ${fmtMa(dc.ic)}, gm = ${fmtMs(ac.gm)}, rπ = ${fmtOhm(ac.rPi)}`,
            calculation: `Rib = ${fmtOhm(ac.rPi)} + ${v.beta + 1}·(${fmtOhm(v.re1)}) = ${fmtOhm(ac.rIb)}  ⇒  Rin = ${fmtOhm(ac.rB)} ∥ ${fmtOhm(ac.rIb)} = ${fmtOhm(ac.rIn)}`,
            explanation: `DC bias uses full \`RE = ${fmtOhm(reTotal)}\`, yielding \`ICQ = ${fmtMa(dc.ic)}\` and \`VCEQ = ${fmtV(dc.vce)}\`. In AC, \`RE1 = ${fmtOhm(v.re1)}\` increases \`Rib\` to \`${fmtOhm(ac.rIb)}\` and total input resistance to \`Rin = ${fmtOhm(ac.rIn)}\`.`,
          },
          {
            stepNumber: 7,
            heading: 'Voltage Gain Calculation',
            formula: `R'L = ${fmtOhm(v.rc)} ∥ ${fmtOhm(v.rl)} = ${fmtOhm(ac.rLoadAc)}`,
            calculation: `Av = −(${v.beta})(${fmtOhm(ac.rLoadAc)}) / (${fmtOhm(ac.rIb)}) = ${ac.avMid.toFixed(1)} V/V`,
            explanation: `Compare this controlled gain (\`${ac.avMid.toFixed(1)} V/V\`) with the fully bypassed value (\`${ac.avBypassed.toFixed(1)} V/V\`) and fully unbypassed value (\`${ac.avUnbypassed.toFixed(2)} V/V\`).`,
            acWave,
          },
          {
            stepNumber: 8,
            heading: 'Final Answer with Units',
            explanation: `\`ICQ = ${fmtMa(dc.ic)}\`, \`Rib = ${fmtOhm(ac.rIb)}\`, \`Rin = ${fmtOhm(ac.rIn)}\`, and \`Av = ${ac.avMid.toFixed(1)} V/V\`.`,
          },
          {
            stepNumber: 9,
            heading: 'Engineering Interpretation',
            explanation: `Partial bypassing decouples DC bias stability (set by \`RE1 + RE2 = ${fmtOhm(reTotal)}\`) from AC midband gain (set by \`RE1 = ${fmtOhm(v.re1)}\`), allowing engineers to hit an exact midband gain target with high input resistance and low distortion.`,
          },
        ],
        finalAnswers: [
          { label: 'ICQ', value: fmtMa(dc.ic) },
          { label: 'Rib (base)', value: fmtOhm(ac.rIb) },
          { label: 'Rin (total)', value: fmtOhm(ac.rIn) },
          { label: 'Av', value: `${ac.avMid.toFixed(1)} V/V` },
        ],
        interpretation: `Splitting the emitter resistor into \`RE1 = ${fmtOhm(v.re1)}\` and \`RE2 = ${fmtOhm(v.re2)}\` delivers a stable \`${ac.avMid.toFixed(1)} V/V\` gain and \`Rin = ${fmtOhm(ac.rIn)}\` while retaining strong DC thermal stability.`,
        answerChecks: [
          { id: 'rib', label: 'Base input resistance Rib', symbol: 'Rib', unit: 'kΩ', expected: roundTo(ac.rIb / 1e3, 2), relTol: 0.04, absTol: 0.4 },
          { id: 'ri', label: 'Total input resistance Rin', symbol: 'Rin', unit: 'kΩ', expected: roundTo(ac.rIn / 1e3, 2), relTol: 0.04, absTol: 0.15 },
          { id: 'av', label: 'Midband voltage gain Av', symbol: 'Av', unit: 'V/V', expected: roundTo(ac.avMid, 1), relTol: 0.04, absTol: 0.6, checkSign: true },
        ],
        variantSeed: seed,
      };
    }

    // ------------------------------------------------------------------------
    // L3-P8: Early Effect (Finite Output Resistance ro = VA / ICQ)
    // ------------------------------------------------------------------------
    case 7: {
      const v = pickVariant(
        [
          { vcc: 15, r1: 47000, r2: 10000, rc: 4700, re: 1000, rl: 10000, beta: 100, va: 60 },
          { vcc: 15, r1: 39000, r2: 8200, rc: 3900, re: 1000, rl: 12000, beta: 120, va: 75 },
          { vcc: 12, r1: 33000, r2: 6800, rc: 3300, re: 820, rl: 8200, beta: 100, va: 50 },
        ],
        seed
      );
      const dc = solveDcExact({
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: v.re,
        beta: v.beta,
        vbe: 0.7,
      });
      const acWithRo = solveAcSmallSignal({
        dc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        reTotal: v.re,
        reUnbypassed: 0,
        beta: v.beta,
        rl: v.rl,
        va: v.va,
        vt: 0.025,
      });
      const acIdeal = solveAcSmallSignal({
        dc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        reTotal: v.re,
        reUnbypassed: 0,
        beta: v.beta,
        rl: v.rl,
        va: Infinity,
        vt: 0.025,
      });
      const pctError = ((Math.abs(acIdeal.avMid) - Math.abs(acWithRo.avMid)) / Math.abs(acWithRo.avMid)) * 100;

      const circuit: CircuitConfig = {
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: v.re,
        rl: v.rl,
        beta: v.beta,
        vbe: 0.7,
        vt: 0.025,
        va: v.va,
        hasCapacitors: true,
        hasCeBypass: true,
      };

      return {
        id: `t15-l3-p8-s${seed}`,
        level: 3,
        numberInLevel: num,
        conceptTag: 'Early Effect & Finite ro',
        title: 'Impact of Early Effect (ro = VA / ICQ) on Output Resistance and Midband Gain',
        statement: `A bypassed RC-coupled CE amplifier (\`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\`, \`RL = ${fmtOhm(v.rl)}\`, \`β = ${v.beta}\`) uses a BJT with Early voltage \`VA = ${v.va} V\`. Assuming \`Rsig = 0\`, determine the transistor output resistance \`ro = VA / ICQ\`, amplifier output resistance \`Rout = RC ∥ ro\`, and exact midband gain \`Av = −gm(RC ∥ RL ∥ ro)\`. Quantify the error introduced if \`ro\` is neglected.`,
        givenData: [
          { label: 'VCC', value: fmtV(v.vcc, 0) },
          { label: 'R1 / R2', value: `${fmtOhm(v.r1)} / ${fmtOhm(v.r2)}` },
          { label: 'RC / RE / RL', value: `${fmtOhm(v.rc)} / ${fmtOhm(v.re)} (CE) / ${fmtOhm(v.rl)}` },
          { label: 'β / Early Voltage VA', value: `${v.beta} / ${v.va} V` },
          { label: 'Source Resistance', value: 'Rsig = 0 Ω' },
        ],
        requiredQuantities: [
          'Transistor output resistance `ro = VA / ICQ` (kΩ)',
          'Amplifier output resistance `Rout = RC ∥ ro` (kΩ)',
          'Midband gain including Early effect `Av` (V/V)',
          'Percentage overestimation if `ro` is neglected',
        ],
        assumptions: [
          'Silicon BJT in active region (`VBE = 0.7 V`, `VT = 25 mV`).',
          'Early effect is modeled by finite `ro = VA / ICQ` in parallel with the collector-emitter current source `gm·vπ`.',
          'Coupling and bypass capacitors are ideal AC short circuits at midband.',
        ],
        keyFormulas: [
          'ro = VA / ICQ',
          'Rout = RC ∥ ro',
          'Av = −gm · (RC ∥ RL ∥ ro)',
        ],
        hint: 'In a bypassed CE stage, `ro` connects directly from collector to AC ground, so it sits in parallel with `RC` and `RL`.',
        circuit,
        primaryDiagram: 'full-rc-coupled',
        primaryDiagramTitle: 'Bypassed RC-Coupled CE Amplifier (With Finite Early Voltage VA)',
        secondaryDiagrams: [
          { kind: 'ac-equivalent', title: 'Midband AC Equivalent Circuit' },
          { kind: 'hybrid-pi', title: 'Hybrid-π Model Including Finite ro' },
        ],
        steps: [
          {
            stepNumber: 1,
            heading: 'Given Data',
            explanation: `\`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\` (bypassed), \`RL = ${fmtOhm(v.rl)}\`, \`β = ${v.beta}\`, \`VA = ${v.va} V\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Required Parameters',
            explanation: 'Find `ro`, `Rout = RC ∥ ro`, exact `Av`, and percentage error when `ro` is omitted.',
          },
          {
            stepNumber: 3,
            heading: 'Original Circuit Diagram',
            explanation: 'Complete RC-coupled CE amplifier with emitter bypass capacitor `CE` connected.',
            diagram: 'full-rc-coupled',
          },
          {
            stepNumber: 4,
            heading: 'AC Equivalent Circuit',
            explanation: 'Emitter is at AC ground while `RC` and `RL` connect from collector to ground.',
            diagram: 'ac-equivalent',
          },
          {
            stepNumber: 5,
            heading: 'Relevant Small-Signal Equations',
            formula: 'ro = VA / ICQ   |   Rout = RC ∥ ro   |   Av = −gm · (RC ∥ RL ∥ ro)',
            explanation: 'The hybrid-π schematic explicitly includes `ro` between collector and emitter (AC ground), paralleling `RC` and `RL`.',
            diagram: 'hybrid-pi',
          },
          {
            stepNumber: 6,
            heading: 'Step-by-Step Parameter Calculations',
            formula: `ICQ = ${fmtMa(dc.ic)} ⇒ gm = ${fmtMs(acWithRo.gm)},  ro = ${v.va} V / ${fmtMa(dc.ic)} = ${fmtOhm(acWithRo.ro)}`,
            calculation: `Rout = ${fmtOhm(v.rc)} ∥ ${fmtOhm(acWithRo.ro)} = ${fmtOhm(acWithRo.rOut)}   |   RC ∥ RL ∥ ro = ${fmtOhm(acWithRo.rLoadAc)}`,
            explanation: `Because \`ro = ${fmtOhm(acWithRo.ro)}\` is finite, it reduces amplifier output resistance from \`RC = ${fmtOhm(v.rc)}\` to \`Rout = ${fmtOhm(acWithRo.rOut)}\`.`,
          },
          {
            stepNumber: 7,
            heading: 'Voltage Gain Calculation',
            formula: `Av(with ro) = −(${(acWithRo.gm * 1e3).toFixed(2)} mS)(${fmtOhm(acWithRo.rLoadAc)}) = ${acWithRo.avMid.toFixed(1)} V/V`,
            calculation: `Av(ro = ∞) = ${acIdeal.avMid.toFixed(1)} V/V  ⇒  Overestimation if ro ignored = ${pctError.toFixed(1)}%`,
            explanation: `Including \`ro\` lowers the gain magnitude from \`${Math.abs(acIdeal.avMid).toFixed(1)}\` to \`${Math.abs(acWithRo.avMid).toFixed(1)}\`.`,
          },
          {
            stepNumber: 8,
            heading: 'Final Answer with Units',
            explanation: `\`ro = ${fmtOhm(acWithRo.ro)}\`, \`Rout = ${fmtOhm(acWithRo.rOut)}\`, \`Av = ${acWithRo.avMid.toFixed(1)} V/V\` (neglecting \`ro\` overestimates gain by \`${pctError.toFixed(1)}%\`).`,
          },
          {
            stepNumber: 9,
            heading: 'Engineering Interpretation',
            explanation: `A practical rule of thumb is that \`ro\` can safely be ignored when \`ro ≥ 10 · (RC ∥ RL)\`. Here \`ro / (RC ∥ RL) = ${(acWithRo.ro / parallel(v.rc, v.rl)).toFixed(1)}\`, so including \`ro\` noticeably improves accuracy.`,
          },
        ],
        finalAnswers: [
          { label: 'ro = VA / ICQ', value: fmtOhm(acWithRo.ro) },
          { label: 'Rout = RC ∥ ro', value: fmtOhm(acWithRo.rOut) },
          { label: 'Av (with ro)', value: `${acWithRo.avMid.toFixed(1)} V/V` },
          { label: 'Error if ro ignored', value: `+${pctError.toFixed(1)}%` },
        ],
        interpretation: `Finite Early voltage \`VA = ${v.va} V\` introduces \`ro = ${fmtOhm(acWithRo.ro)}\` in parallel with \`RC ∥ RL\`, lowering both \`Rout\` and \`|Av|\`.`,
        answerChecks: [
          { id: 'ro_bjt', label: 'Transistor output resistance ro', symbol: 'ro', unit: 'kΩ', expected: roundTo(acWithRo.ro / 1e3, 1), relTol: 0.04, absTol: 1.0 },
          { id: 'rout', label: 'Amplifier output resistance Rout', symbol: 'Rout', unit: 'kΩ', expected: roundTo(acWithRo.rOut / 1e3, 2), relTol: 0.04, absTol: 0.1 },
          { id: 'av', label: 'Exact midband gain Av', symbol: 'Av', unit: 'V/V', expected: roundTo(acWithRo.avMid, 1), relTol: 0.04, absTol: 2.5, checkSign: true },
        ],
        variantSeed: seed,
      };
    }

    // ------------------------------------------------------------------------
    // L3-P9: High-Input-Resistance Stage & Rib vs RB Dominance
    // ------------------------------------------------------------------------
    case 8: {
      const v = pickVariant(
        [
          { vcc: 15, r1: 120000, r2: 27000, rc: 4700, re1: 470, re2: 1500, rl: 15000, rsig: 2200, beta: 150 },
          { vcc: 15, r1: 100000, r2: 22000, rc: 3900, re1: 390, re2: 1200, rl: 12000, rsig: 1800, beta: 140 },
          { vcc: 12, r1: 100000, r2: 22000, rc: 3900, re1: 470, re2: 1000, rl: 10000, rsig: 2000, beta: 160 },
        ],
        seed
      );
      const reTotal = v.re1 + v.re2;
      const dc = solveDcExact({
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: reTotal,
        beta: v.beta,
        vbe: 0.7,
      });
      const ac = solveAcSmallSignal({
        dc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        reTotal,
        reUnbypassed: v.re1,
        beta: v.beta,
        rl: v.rl,
        rsig: v.rsig,
        vt: 0.025,
      });

      const circuit: CircuitConfig = {
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: reTotal,
        re1: v.re1,
        re2: v.re2,
        rl: v.rl,
        rsig: v.rsig,
        beta: v.beta,
        vbe: 0.7,
        vt: 0.025,
        hasCapacitors: true,
        hasCeBypass: true,
      };

      return {
        id: `t15-l3-p9-s${seed}`,
        level: 3,
        numberInLevel: num,
        conceptTag: 'High Input Resistance (RB vs Rib)',
        title: 'High-Input-Resistance CE Preamplifier: Balancing Bias Divider RB and Base Resistance Rib',
        statement: `A high-impedance sensor (\`Rsig = ${fmtOhm(v.rsig)}\`) feeds a split-emitter RC-coupled CE preamplifier with \`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE1 = ${fmtOhm(v.re1)}\` (unbypassed), \`RE2 = ${fmtOhm(v.re2)}\` (bypassed), \`RL = ${fmtOhm(v.rl)}\`, and \`β = ${v.beta}\` (\`ro = ∞\`). Determine \`RB = R1 ∥ R2\`, \`Rib\`, \`Rin\`, \`Av\`, and overall voltage gain \`Avs\`.`,
        givenData: [
          { label: 'Rsig / VCC', value: `${fmtOhm(v.rsig)} / ${fmtV(v.vcc, 0)}` },
          { label: 'R1 / R2', value: `${fmtOhm(v.r1)} / ${fmtOhm(v.r2)}` },
          { label: 'RE1 (AC) / RE2 (bypassed)', value: `${fmtOhm(v.re1)} / ${fmtOhm(v.re2)}` },
          { label: 'RC / RL', value: `${fmtOhm(v.rc)} / ${fmtOhm(v.rl)}` },
          { label: 'β', value: `${v.beta} (ro = ∞)` },
        ],
        requiredQuantities: [
          'Bias divider resistance `RB = R1 ∥ R2` (kΩ)',
          'Transistor base input resistance `Rib = rπ + (β + 1)RE1` (kΩ)',
          'Total amplifier input resistance `Rin = RB ∥ Rib` (kΩ)',
          'Stage gain `Av` and overall gain `Avs` (V/V)',
        ],
        assumptions: [
          'Active-region silicon BJT (`VBE = 0.7 V`, `VT = 25 mV`, `ro = ∞`).',
          'Full `RE1 + RE2` sets the DC bias point; only `RE1` appears in the AC small-signal model.',
        ],
        keyFormulas: [
          'RB = R1 ∥ R2   |   Rib = rπ + (β + 1)·RE1   |   Rin = RB ∥ Rib',
          'Av = −β · (RC ∥ RL) / Rib',
          'Avs = [Rin / (Rsig + Rin)] · Av',
        ],
        hint: 'Check which branch—`RB` or `Rib`—limits `Rin`. Because `Rib` is very large due to `(β+1)RE1`, `Rin` is primarily governed by `RB = R1 ∥ R2`.',
        circuit,
        primaryDiagram: 'full-rc-coupled',
        primaryDiagramTitle: 'High-Input-Resistance Split-Emitter RC-Coupled CE Stage',
        secondaryDiagrams: [
          { kind: 'ac-equivalent', title: 'AC Equivalent Circuit' },
          { kind: 'hybrid-pi', title: 'Hybrid-π Equivalent Showing RB vs Rib' },
        ],
        steps: [
          {
            stepNumber: 1,
            heading: 'Given Data',
            explanation: `\`VCC = ${v.vcc} V\`, \`Rsig = ${fmtOhm(v.rsig)}\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE1 = ${fmtOhm(v.re1)}\`, \`RE2 = ${fmtOhm(v.re2)}\` (bypassed), \`RL = ${fmtOhm(v.rl)}\`, \`β = ${v.beta}\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Required Parameters',
            explanation: 'Calculate `RB`, `Rib`, `Rin`, `Av`, and overall voltage gain `Avs`.',
          },
          {
            stepNumber: 3,
            heading: 'Original Circuit Diagram',
            explanation: 'Large voltage-divider resistors paired with partial emitter degeneration keep total `Rin` high for the `Rsig` sensor.',
            diagram: 'full-rc-coupled',
          },
          {
            stepNumber: 4,
            heading: 'AC Equivalent Circuit',
            explanation: 'At midband AC, `RE2` is shorted by `CE`, while `RE1` remains in series with the emitter.',
            diagram: 'ac-equivalent',
          },
          {
            stepNumber: 5,
            heading: 'Relevant Small-Signal Equations',
            formula: 'Rib = rπ + (β + 1)·RE1   |   Rin = RB ∥ Rib   |   Avs = [Rin / (Rsig + Rin)] · Av',
            explanation: 'The hybrid-π network shows `RB` in parallel with the boosted base impedance `Rib`.',
            diagram: 'hybrid-pi',
          },
          {
            stepNumber: 6,
            heading: 'Step-by-Step Parameter Calculations',
            formula: `ICQ = ${fmtMa(dc.ic)} ⇒ gm = ${fmtMs(ac.gm)},  rπ = ${fmtOhm(ac.rPi)}`,
            calculation: `RB = ${fmtOhm(ac.rB)}  |  Rib = ${fmtOhm(ac.rIb)}  ⇒  Rin = ${fmtOhm(ac.rB)} ∥ ${fmtOhm(ac.rIb)} = ${fmtOhm(ac.rIn)}`,
            explanation: `Because \`Rib = ${fmtOhm(ac.rIb)}\` exceeds \`RB = ${fmtOhm(ac.rB)}\`, the total input resistance is \`Rin = ${fmtOhm(ac.rIn)}\`, allowing \`${((ac.rIn / (v.rsig + ac.rIn)) * 100).toFixed(1)}%\` of \`vs\` to reach the base.`,
          },
          {
            stepNumber: 7,
            heading: 'Voltage Gain Calculation',
            formula: `Av = −(${v.beta})(${fmtOhm(ac.rLoadAc)}) / (${fmtOhm(ac.rIb)}) = ${ac.avMid.toFixed(2)} V/V`,
            calculation: `Avs = [${fmtOhm(ac.rIn)} / (${fmtOhm(v.rsig)} + ${fmtOhm(ac.rIn)})] × (${ac.avMid.toFixed(2)}) = ${ac.avs.toFixed(2)} V/V`,
            explanation: `High input resistance preserves \`${((ac.rIn / (v.rsig + ac.rIn)) * 100).toFixed(1)}%\` of the stage gain, delivering \`Avs = ${ac.avs.toFixed(2)} V/V\`.`,
          },
          {
            stepNumber: 8,
            heading: 'Final Answer with Units',
            explanation: `\`RB = ${fmtOhm(ac.rB)}\`, \`Rib = ${fmtOhm(ac.rIb)}\`, \`Rin = ${fmtOhm(ac.rIn)}\`, \`Av = ${ac.avMid.toFixed(2)} V/V\`, and \`Avs = ${ac.avs.toFixed(2)} V/V\`.`,
          },
          {
            stepNumber: 9,
            heading: 'Engineering Interpretation',
            explanation: `Even though \`Rib = ${fmtOhm(ac.rIb)}\` is large, \`Rin = ${fmtOhm(ac.rIn)}\` cannot exceed \`RB = ${fmtOhm(ac.rB)}\`. To raise \`Rin\` further, both \`R1, R2\` and \`RE1\` must be scaled thoughtfully while verifying that DC base-current loading remains acceptable.`,
          },
        ],
        finalAnswers: [
          { label: 'RB = R1 ∥ R2', value: fmtOhm(ac.rB) },
          { label: 'Rib (base)', value: fmtOhm(ac.rIb) },
          { label: 'Rin (total)', value: fmtOhm(ac.rIn) },
          { label: 'Avs = vo / vs', value: `${ac.avs.toFixed(2)} V/V` },
        ],
        interpretation: `Pairing large bias resistors (\`RB = ${fmtOhm(ac.rB)}\`) with partial emitter degeneration (\`RE1 = ${fmtOhm(v.re1)}\`) achieves \`Rin = ${fmtOhm(ac.rIn)}\`, minimizing loading of the \`${fmtOhm(v.rsig)}\` source.`,
        answerChecks: [
          { id: 'rib', label: 'Base input resistance Rib', symbol: 'Rib', unit: 'kΩ', expected: roundTo(ac.rIb / 1e3, 1), relTol: 0.04, absTol: 1.5 },
          { id: 'ri', label: 'Total amplifier input resistance Rin', symbol: 'Rin', unit: 'kΩ', expected: roundTo(ac.rIn / 1e3, 2), relTol: 0.04, absTol: 0.4 },
          { id: 'avs', label: 'Overall voltage gain Avs', symbol: 'Avs', unit: 'V/V', expected: roundTo(ac.avs, 2), relTol: 0.04, absTol: 0.25, checkSign: true },
        ],
        variantSeed: seed,
      };
    }

    // ------------------------------------------------------------------------
    // L3-P10: Complete Loaded + Source-Resistance + Output Peak Voltage Analysis
    // ------------------------------------------------------------------------
    default: {
      const v = pickVariant(
        [
          { vcc: 15, r1: 39000, r2: 8200, rc: 3300, re: 1000, rl: 6800, rsig: 600, beta: 120, va: 100, vsPeakMv: 10 },
          { vcc: 12, r1: 33000, r2: 6800, rc: 2700, re: 1000, rl: 5600, rsig: 500, beta: 100, va: 100, vsPeakMv: 8 },
          { vcc: 15, r1: 47000, r2: 10000, rc: 3900, re: 1200, rl: 8200, rsig: 1000, beta: 110, va: 80, vsPeakMv: 12 },
        ],
        seed
      );
      const dc = solveDcExact({
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: v.re,
        beta: v.beta,
        vbe: 0.7,
      });
      const ac = solveAcSmallSignal({
        dc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        reTotal: v.re,
        reUnbypassed: 0,
        beta: v.beta,
        rl: v.rl,
        rsig: v.rsig,
        va: v.va,
        vt: 0.025,
      });
      const voPeakV = (Math.abs(ac.avs) * v.vsPeakMv) / 1000;
      const viPeakMv = v.vsPeakMv * (ac.rIn / (v.rsig + ac.rIn));

      const circuit: CircuitConfig = {
        vcc: v.vcc,
        r1: v.r1,
        r2: v.r2,
        rc: v.rc,
        re: v.re,
        rl: v.rl,
        rsig: v.rsig,
        beta: v.beta,
        vbe: 0.7,
        vt: 0.025,
        va: v.va,
        hasCapacitors: true,
        hasCeBypass: true,
      };

      const acWave = {
        viPeakMv: v.vsPeakMv,
        avPrimary: ac.avs,
        primaryLabel: `Output vo (Peak = ${voPeakV.toFixed(2)} V, Avs = ${ac.avs.toFixed(1)})`,
        title: `Complete Stage Waveform: Source vs = ${v.vsPeakMv} mV peak → Output vo = ${voPeakV.toFixed(2)} V peak`,
      };

      return {
        id: `t15-l3-p10-s${seed}`,
        level: 3,
        numberInLevel: num,
        conceptTag: 'Complete Midband Small-Signal Performance',
        title: 'Comprehensive Midband Analysis: gm, rπ, Rin, Rout, Av, Avs, and Output Peak Voltage',
        statement: `Perform a complete midband small-signal analysis of a bypassed RC-coupled CE amplifier with \`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\`, \`RL = ${fmtOhm(v.rl)}\`, \`Rsig = ${fmtOhm(v.rsig)}\`, \`β = ${v.beta}\`, and \`VA = ${v.va} V\`. Find \`gm\`, \`rπ\`, \`Rin\`, \`Rout\`, \`Av\`, \`Avs\`, and the peak output voltage \`vo(peak)\` when \`vs(t) = ${v.vsPeakMv} sin(ωt) mV\`.`,
        givenData: [
          { label: 'Input Source', value: `vs = ${v.vsPeakMv} mV peak, Rsig = ${fmtOhm(v.rsig)}` },
          { label: 'VCC / β / VA', value: `${v.vcc} V / ${v.beta} / ${v.va} V` },
          { label: 'R1 / R2', value: `${fmtOhm(v.r1)} / ${fmtOhm(v.r2)}` },
          { label: 'RC / RE / RL', value: `${fmtOhm(v.rc)} / ${fmtOhm(v.re)} (CE) / ${fmtOhm(v.rl)}` },
        ],
        requiredQuantities: [
          'Small-signal parameters `gm` (mS), `rπ` (kΩ), and `ro` (kΩ)',
          'Port resistances `Rin` (kΩ) and `Rout` (kΩ)',
          'Stage gain `Av` and overall voltage gain `Avs` (V/V)',
          'Peak output voltage `vo(peak)` (V) and small-signal validity check (`vbe < 10 mV`)',
        ],
        assumptions: [
          'Active-region silicon BJT (`VBE = 0.7 V`, `VT = 25 mV`), Early effect included (`ro = VA / ICQ`).',
          'Midband capacitors `C1`, `C2`, `CE` act as ideal AC short circuits.',
        ],
        keyFormulas: [
          'gm = ICQ / VT   |   rπ = β / gm   |   ro = VA / ICQ',
          'Rin = R1 ∥ R2 ∥ rπ   |   Rout = RC ∥ ro',
          'Av = −gm · (RC ∥ RL ∥ ro)   |   Avs = [Rin / (Rsig + Rin)] · Av',
          'vo(peak) = |Avs| · vs(peak)',
        ],
        hint: 'Work systematically: DC Q-point → `gm, rπ, ro` → `Rin, Rout` → `Av` → `Avs` → `vo(peak)`. Check that `vi(peak)` stays small (`≤ 10 mV`) for linear small-signal operation.',
        circuit,
        primaryDiagram: 'full-rc-coupled',
        primaryDiagramTitle: 'Complete RC-Coupled CE Amplifier (With Rsig, RL, CE, and VA)',
        secondaryDiagrams: [
          { kind: 'ac-equivalent', title: 'Complete Midband AC Equivalent Circuit' },
          { kind: 'hybrid-pi', title: 'Complete Hybrid-π Equivalent Circuit (with ro)' },
        ],
        acWaveData: acWave,
        steps: [
          {
            stepNumber: 1,
            heading: 'Given Data',
            explanation: `\`VCC = ${v.vcc} V\`, \`R1 = ${fmtOhm(v.r1)}\`, \`R2 = ${fmtOhm(v.r2)}\`, \`RC = ${fmtOhm(v.rc)}\`, \`RE = ${fmtOhm(v.re)}\` (bypassed), \`RL = ${fmtOhm(v.rl)}\`, \`Rsig = ${fmtOhm(v.rsig)}\`, \`β = ${v.beta}\`, \`VA = ${v.va} V\`, \`vs(peak) = ${v.vsPeakMv} mV\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Required Parameters',
            explanation: 'Calculate `gm`, `rπ`, `ro`, `Rin`, `Rout`, `Av`, `Avs`, and `vo(peak)`.',
          },
          {
            stepNumber: 3,
            heading: 'Original Circuit Diagram',
            explanation: 'Complete single-stage RC-coupled CE amplifier including finite source impedance and external load.',
            diagram: 'full-rc-coupled',
          },
          {
            stepNumber: 4,
            heading: 'AC Equivalent Circuit',
            explanation: 'Midband AC schematic showing `Rsig`, parallel bias divider `R1 ∥ R2`, grounded emitter, and parallel collector load `RC ∥ RL`.',
            diagram: 'ac-equivalent',
          },
          {
            stepNumber: 5,
            heading: 'Relevant Small-Signal Equations',
            formula: 'Rin = RB ∥ rπ  |  Rout = RC ∥ ro  |  Av = −gm·(RC ∥ RL ∥ ro)  |  Avs = [Rin/(Rsig+Rin)]·Av',
            explanation: 'Full hybrid-π small-signal equivalent including `ro = VA / ICQ` at the output port.',
            diagram: 'hybrid-pi',
          },
          {
            stepNumber: 6,
            heading: 'Step-by-Step Parameter Calculations',
            formula: `ICQ = ${fmtMa(dc.ic)}, VCEQ = ${fmtV(dc.vce)} ⇒ gm = ${fmtMs(ac.gm)}, rπ = ${fmtOhm(ac.rPi)}, ro = ${fmtOhm(ac.ro)}`,
            calculation: `Rin = ${fmtOhm(ac.rB)} ∥ ${fmtOhm(ac.rPi)} = ${fmtOhm(ac.rIn)}   |   Rout = ${fmtOhm(v.rc)} ∥ ${fmtOhm(ac.ro)} = ${fmtOhm(ac.rOut)}`,
            explanation: `The BJT is well inside the active region (\`VCEQ = ${fmtV(dc.vce)}\`). Input attenuation factor is \`vi / vs = ${(ac.rIn / (v.rsig + ac.rIn)).toFixed(3)}\`, so \`vi(peak) = ${viPeakMv.toFixed(2)} mV\`.`,
          },
          {
            stepNumber: 7,
            heading: 'Voltage Gain Calculation',
            formula: `Av = −(${(ac.gm * 1e3).toFixed(2)} mS)(${fmtOhm(ac.rLoadAc)}) = ${ac.avMid.toFixed(1)} V/V   ⇒   Avs = ${ac.avs.toFixed(1)} V/V`,
            calculation: `vo(peak) = |${ac.avs.toFixed(1)}| × ${v.vsPeakMv} mV = ${voPeakV.toFixed(2)} V`,
            explanation: `The output waveform is inverted by 180° with peak amplitude \`${voPeakV.toFixed(2)} V\`, safely within the available active-region headroom (\`VCEQ = ${fmtV(dc.vce)}\`).`,
            acWave,
          },
          {
            stepNumber: 8,
            heading: 'Final Answer with Units',
            explanation: `\`gm = ${fmtMs(ac.gm)}\`, \`rπ = ${fmtOhm(ac.rPi)}\`, \`Rin = ${fmtOhm(ac.rIn)}\`, \`Rout = ${fmtOhm(ac.rOut)}\`, \`Av = ${ac.avMid.toFixed(1)} V/V\`, \`Avs = ${ac.avs.toFixed(1)} V/V\`, and \`vo(peak) = ${voPeakV.toFixed(2)} V\`.`,
          },
          {
            stepNumber: 9,
            heading: 'Engineering Interpretation',
            explanation: `Because \`vi(peak) = ${viPeakMv.toFixed(2)} mV < 10 mV\` (\`≪ 2·VT = 50 mV\`) and \`vo(peak) = ${voPeakV.toFixed(2)} V\` stays well inside the AC collector swing limits, the small-signal linear hybrid-π model is valid and output distortion remains low.`,
          },
        ],
        finalAnswers: [
          { label: 'Rin / Rout', value: `${fmtOhm(ac.rIn)} / ${fmtOhm(ac.rOut)}` },
          { label: 'Av', value: `${ac.avMid.toFixed(1)} V/V` },
          { label: 'Avs', value: `${ac.avs.toFixed(1)} V/V` },
          { label: 'vo(peak)', value: fmtV(voPeakV) },
        ],
        interpretation: `Complete midband verification confirms \`Avs = ${ac.avs.toFixed(1)} V/V\` and \`vo(peak) = ${voPeakV.toFixed(2)} V\` with valid small-signal base-emitter excursion (\`${viPeakMv.toFixed(2)} mV\`).`,
        answerChecks: [
          { id: 'ri', label: 'Amplifier input resistance Rin', symbol: 'Rin', unit: 'kΩ', expected: roundTo(ac.rIn / 1e3, 2), relTol: 0.04, absTol: 0.08 },
          { id: 'avs', label: 'Overall voltage gain Avs', symbol: 'Avs', unit: 'V/V', expected: roundTo(ac.avs, 1), relTol: 0.04, absTol: 2.5, checkSign: true },
          { id: 'vopk', label: 'Peak output voltage vo(peak)', symbol: 'vo(peak)', unit: 'V', expected: roundTo(voPeakV, 2), relTol: 0.05, absTol: 0.08, checkSign: false },
        ],
        variantSeed: seed,
      };
    }
  }
}

// ============================================================================
// LEVEL 4 – DESIGN AND APPLICATION (10 PROBLEMS)
// Exact 12-step solution format required:
// 1. Design specifications
// 2. Design assumptions
// 3. Initial circuit selection
// 4. DC bias calculations
// 5. Selection of RC and RE
// 6. Calculation of R1 and R2
// 7. Verification of Q-point (recalculated using chosen E24 standard resistors!)
// 8. AC small-signal calculations
// 9. Voltage gain verification
// 10. Final component selection
// 11. Complete circuit diagram with calculated component values
// 12. Design summary table
// ============================================================================

interface DesignBuildInput {
  id: string;
  numberInLevel: number;
  conceptTag: string;
  title: string;
  statement: string;
  specList: { label: string; value: string }[];
  requiredQuantities: string[];
  assumptions: string[];
  keyFormulas: string[];
  hint: string;
  topologyNote: string;
  vcc: number;
  beta: number;
  targetIcMa: number;
  targetVce: number;
  targetVe: number;
  targetGainText: string;
  rcIdeal: number;
  reIdeal: number;
  re1Ideal?: number;
  re2Ideal?: number;
  r1Ideal: number;
  r2Ideal: number;
  rcStd: number;
  reStd: number;
  re1Std?: number;
  re2Std?: number;
  r1Std: number;
  r2Std: number;
  rl?: number;
  rsig?: number;
  hasCeBypass: boolean;
  extraVerificationNote?: string;
  secondaryBeta?: number;
  answerChecks: Topic15Problem['answerChecks'];
  extraSummaryRows?: { parameter: string; target: string; verified: string; status: string }[];
  seed: number;
}

function assembleLevel4Problem(inp: DesignBuildInput): Topic15Problem {
  const dcVer = solveDcExact({
    vcc: inp.vcc,
    r1: inp.r1Std,
    r2: inp.r2Std,
    rc: inp.rcStd,
    re: inp.reStd,
    beta: inp.beta,
    vbe: 0.7,
  });

  const reUnbypassed = inp.re1Std !== undefined ? inp.re1Std : inp.hasCeBypass ? 0 : inp.reStd;
  const acVer = solveAcSmallSignal({
    dc: dcVer,
    r1: inp.r1Std,
    r2: inp.r2Std,
    rc: inp.rcStd,
    reTotal: inp.reStd,
    reUnbypassed,
    beta: inp.beta,
    rl: inp.rl,
    rsig: inp.rsig,
    vt: 0.025,
  });

  const dcSecondary = inp.secondaryBeta
    ? solveDcExact({
        vcc: inp.vcc,
        r1: inp.r1Std,
        r2: inp.r2Std,
        rc: inp.rcStd,
        re: inp.reStd,
        beta: inp.secondaryBeta,
        vbe: 0.7,
      })
    : undefined;

  const circuit: CircuitConfig = {
    vcc: inp.vcc,
    r1: inp.r1Std,
    r2: inp.r2Std,
    rc: inp.rcStd,
    re: inp.reStd,
    re1: inp.re1Std,
    re2: inp.re2Std,
    rl: inp.rl,
    rsig: inp.rsig,
    beta: inp.beta,
    vbe: 0.7,
    vt: 0.025,
    hasCapacitors: true,
    hasCeBypass: inp.hasCeBypass,
    c1Label: '10 µF',
    c2Label: '10 µF',
    ceLabel: inp.hasCeBypass ? '100 µF' : undefined,
  };

  const loadLineData = {
    vcc: inp.vcc,
    icSatMa: dcVer.icSat * 1e3,
    qPoint: {
      vce: dcVer.vce,
      icMa: dcVer.ic * 1e3,
      label: inp.secondaryBeta ? `Q(β=${inp.beta})` : 'Q (Verified E24)',
    },
    targetQPoint: {
      vce: inp.targetVce,
      icMa: inp.targetIcMa,
      label: 'Target Q',
    },
    secondaryQPoint: dcSecondary
      ? {
          vce: dcSecondary.vce,
          icMa: dcSecondary.ic * 1e3,
          label: `Q(β=${inp.secondaryBeta})`,
        }
      : undefined,
    regionText: 'Verified Active Region',
    title: 'DC Load-Line Verification (IC vs VCE): Target Q-Point vs Standard E24 Design',
  };

  const viPeakMv = Math.abs(acVer.avMid) > 40 ? 5 : Math.abs(acVer.avMid) > 12 ? 20 : 80;
  const acWaveData = {
    viPeakMv,
    avPrimary: acVer.avMid,
    primaryLabel: `Verified Output (Av = ${acVer.avMid.toFixed(1)} V/V)`,
    title: `Verified Midband AC Gain Response (vi = ${viPeakMv} mV peak)`,
  };

  const icErrPct = Math.abs(((dcVer.ic * 1e3 - inp.targetIcMa) / inp.targetIcMa) * 100);
  const vceErrPct = Math.abs(((dcVer.vce - inp.targetVce) / inp.targetVce) * 100);

  const summaryTable = [
    {
      parameter: 'Quiescent Collector Current ICQ',
      target: `${inp.targetIcMa.toFixed(2)} mA`,
      verified: fmtMa(dcVer.ic),
      status: icErrPct <= 10 ? `Pass (${icErrPct.toFixed(1)}% dev)` : `Adjusted (${icErrPct.toFixed(1)}%)`,
    },
    {
      parameter: 'Quiescent Collector–Emitter Voltage VCEQ',
      target: fmtV(inp.targetVce),
      verified: fmtV(dcVer.vce),
      status: dcVer.region === 'Active' ? `Pass (${vceErrPct.toFixed(1)}% dev)` : 'Check',
    },
    {
      parameter: 'Bias Stiffness (β+1)RE / RTh',
      target: '≥ 10 (stiff divider)',
      verified: `${dcVer.stiffnessRatio.toFixed(1)}`,
      status: dcVer.stiffnessRatio >= 8 ? 'Pass' : 'Moderate',
    },
    {
      parameter: 'Input Resistance Rin',
      target: inp.re1Std !== undefined || !inp.hasCeBypass ? 'Elevated via RE' : 'Standard CE',
      verified: fmtOhm(acVer.rIn),
      status: 'Verified',
    },
    {
      parameter: 'Output Resistance Rout',
      target: '≈ RC',
      verified: fmtOhm(acVer.rOut),
      status: 'Verified',
    },
    {
      parameter: 'Midband Voltage Gain Av',
      target: inp.targetGainText,
      verified: `${acVer.avMid.toFixed(1)} V/V`,
      status: 'Verified',
    },
    ...(inp.extraSummaryRows ?? []),
  ];

  const reSelectText =
    inp.re1Std !== undefined && inp.re2Std !== undefined
      ? `RE,DC(ideal) = ${fmtOhm(inp.reIdeal)} → Split into RE1 = ${fmtOhm(inp.re1Std)} (unbypassed) and RE2 = ${fmtOhm(inp.re2Std)} (bypassed), total RE = ${fmtOhm(inp.reStd)}`
      : `RE(ideal) = ${fmtOhm(inp.reIdeal)} → Standard E24: RE = ${fmtOhm(inp.reStd)}`;

  const steps: SolutionStep[] = [
    {
      stepNumber: 1,
      heading: 'Design Specifications',
      explanation: inp.specList.map((s) => `${s.label}: \`${s.value}\``).join('  |  '),
    },
    {
      stepNumber: 2,
      heading: 'Design Assumptions',
      explanation: 'Standard undergraduate analog design assumptions applied consistently across DC and AC verification:',
      bullets: inp.assumptions,
    },
    {
      stepNumber: 3,
      heading: 'Initial Circuit Selection',
      explanation: inp.topologyNote,
    },
    {
      stepNumber: 4,
      heading: 'DC Bias Calculations',
      formula: `VE ≈ ${fmtV(inp.targetVe)},  VB = VE + 0.7 V = ${fmtV(inp.targetVe + 0.7)},  VRC = VCC − VCEQ − VE = ${fmtV(inp.vcc - inp.targetVce - inp.targetVe)}`,
      explanation: `Allocate \`${fmtV(inp.targetVe)}\` across \`RE\` for DC thermal stability, \`${fmtV(inp.targetVce)}\` across the collector-emitter junction for symmetrical active-region swing, and the remaining \`${fmtV(inp.vcc - inp.targetVce - inp.targetVe)}\` across \`RC\`.`,
      diagram: 'dc-equivalent',
      diagramCaption: 'DC bias equivalent circuit (coupling and bypass capacitors open).',
    },
    {
      stepNumber: 5,
      heading: 'Selection of RC and RE',
      formula: `RC(ideal) = ${fmtOhm(inp.rcIdeal)} → E24: ${fmtOhm(inp.rcStd)}`,
      calculation: reSelectText,
      explanation: `Rounding ideal resistor values to nearest standard 5% E24 preferred values gives \`RC = ${fmtOhm(inp.rcStd)}\` and \`RE = ${fmtOhm(inp.reStd)}\`${inp.re1Std !== undefined && inp.re2Std !== undefined ? ` (\`RE1 = ${fmtOhm(inp.re1Std)}\` + \`RE2 = ${fmtOhm(inp.re2Std)}\`)` : ''}.`,
    },
    {
      stepNumber: 6,
      heading: 'Calculation of R1 and R2',
      formula: `R1(ideal) = ${fmtOhm(inp.r1Ideal)} → E24: ${fmtOhm(inp.r1Std)}   |   R2(ideal) = ${fmtOhm(inp.r2Ideal)} → E24: ${fmtOhm(inp.r2Std)}`,
      explanation: `Sizing the divider for a stiff bias network (\`ID ≈ 10·IBQ\` or \`RTh ≤ 0.1·(β+1)·RE\`) ensures the base voltage remains close to \`${fmtV(inp.targetVe + 0.7)}\` despite \`β\` variations, giving standard E24 values \`R1 = ${fmtOhm(inp.r1Std)}\` and \`R2 = ${fmtOhm(inp.r2Std)}\`.`,
    },
    {
      stepNumber: 7,
      heading: 'Verification of Q-Point (Using Chosen Standard Resistors)',
      formula: `VTh = ${fmtV(dcVer.vTh)}, RTh = ${fmtOhm(dcVer.rTh)} ⇒ IBQ = ${fmtUa(dcVer.ib)}, ICQ = ${fmtMa(dcVer.ic)}`,
      calculation: `VCEQ = ${inp.vcc} − (${fmtMa(dcVer.ic)})(${fmtOhm(inp.rcStd)}) − (${fmtMa(dcVer.ie)})(${fmtOhm(inp.reStd)}) = ${fmtV(dcVer.vce)}  [${dcVer.region}]`,
      explanation: `Recalculating the exact DC bias with the chosen E24 resistors confirms \`Q = (VCEQ, ICQ) = (${fmtV(dcVer.vce)}, ${fmtMa(dcVer.ic)})\`—where \`VCEQ\` is the quiescent collector–emitter voltage (horizontal X-axis) and \`ICQ\` is the quiescent collector current (vertical Y-axis)—in the **${dcVer.region} region** (\`${icErrPct.toFixed(1)}%\` from target \`ICQ\`).${inp.extraVerificationNote ? ' ' + inp.extraVerificationNote : ''}`,
      loadLine: loadLineData,
    },
    {
      stepNumber: 8,
      heading: 'AC Small-Signal Calculations',
      formula: `gm = ${fmtMa(dcVer.ic)} / 25 mV = ${fmtMs(acVer.gm)}   |   rπ = ${inp.beta} / ${(acVer.gm * 1e3).toFixed(2)} mS = ${fmtOhm(acVer.rPi)}`,
      calculation: `Rib = ${fmtOhm(acVer.rIb)}  ⇒  Rin = ${fmtOhm(acVer.rB)} ∥ ${fmtOhm(acVer.rIb)} = ${fmtOhm(acVer.rIn)}  |  Rout = ${fmtOhm(acVer.rOut)}`,
      explanation: `Using the verified \`ICQ = ${fmtMa(dcVer.ic)}\`, the midband AC equivalent circuit yields \`gm = ${fmtMs(acVer.gm)}\`, transistor base resistance \`Rib = ${fmtOhm(acVer.rIb)}\`, total input resistance \`Rin = ${fmtOhm(acVer.rIn)}\`, and output resistance \`Rout = ${fmtOhm(acVer.rOut)}\`.`,
      diagram: 'ac-equivalent',
      diagramCaption: 'Midband AC equivalent circuit of the verified design.',
    },
    {
      stepNumber: 9,
      heading: 'Voltage Gain Verification',
      formula:
        reUnbypassed === 0
          ? `Av = −gm · ${inp.rl ? '(RC ∥ RL)' : 'RC'} = −(${(acVer.gm * 1e3).toFixed(2)} mS)(${fmtOhm(acVer.rLoadAc)}) = ${acVer.avMid.toFixed(1)} V/V`
          : `Av = −β · ${inp.rl ? '(RC ∥ RL)' : 'RC'} / [rπ + (β+1)·${inp.re1Std !== undefined ? 'RE1' : 'RE'}] = ${acVer.avMid.toFixed(1)} V/V`,
      calculation: inp.rsig
        ? `Avs = [${fmtOhm(acVer.rIn)} / (${fmtOhm(inp.rsig)} + ${fmtOhm(acVer.rIn)})] × (${acVer.avMid.toFixed(1)}) = ${acVer.avs.toFixed(1)} V/V`
        : `Gain magnitude |Av| = ${Math.abs(acVer.avMid).toFixed(1)} V/V (${(20 * Math.log10(Math.abs(acVer.avMid))).toFixed(1)} dB)`,
      explanation: 'Evaluating the hybrid-π model with the verified E24 components confirms the midband AC voltage gain specification.',
      diagram: 'hybrid-pi',
      acWave: acWaveData,
    },
    {
      stepNumber: 10,
      heading: 'Final Component Selection (Standard E24 Values)',
      explanation: `Final standard 5% E24 resistors: \`R1 = ${fmtOhm(inp.r1Std)}\`, \`R2 = ${fmtOhm(inp.r2Std)}\`, \`RC = ${fmtOhm(inp.rcStd)}\`, ${inp.re1Std !== undefined && inp.re2Std !== undefined ? `\`RE1 = ${fmtOhm(inp.re1Std)}\` (unbypassed), \`RE2 = ${fmtOhm(inp.re2Std)}\` (bypassed)` : `\`RE = ${fmtOhm(inp.reStd)}\`${inp.hasCeBypass ? ' (bypassed by CE)' : ' (unbypassed)'}`}. Midband coupling/bypass capacitors (\`C1, C2${inp.hasCeBypass ? ', CE' : ''}\`) are assumed sufficiently large to act as midband AC short circuits.`,
    },
    {
      stepNumber: 11,
      heading: 'Complete Circuit Diagram with Calculated Component Values',
      explanation: 'Final annotated single-stage RC-coupled CE BJT amplifier ready for laboratory prototyping.',
      diagram: 'full-rc-coupled',
      diagramCaption: 'Complete verified schematic with standard E24 resistor values.',
    },
    {
      stepNumber: 12,
      heading: 'Design Summary Table',
      explanation: 'Side-by-side comparison of target specifications against exact values recomputed from the selected E24 standard components:',
      summaryTable,
    },
  ];

  return {
    id: inp.id,
    level: 4,
    numberInLevel: inp.numberInLevel,
    conceptTag: inp.conceptTag,
    title: inp.title,
    statement: inp.statement,
    givenData: inp.specList,
    requiredQuantities: inp.requiredQuantities,
    assumptions: inp.assumptions,
    keyFormulas: inp.keyFormulas,
    hint: inp.hint,
    circuit,
    primaryDiagram: 'full-rc-coupled',
    primaryDiagramTitle: 'Designed RC-Coupled CE Amplifier (Verified E24 Values)',
    secondaryDiagrams: [
      { kind: 'dc-equivalent', title: 'DC Equivalent Circuit' },
      { kind: 'ac-equivalent', title: 'AC Midband Equivalent Circuit' },
      { kind: 'hybrid-pi', title: 'Hybrid-π Small-Signal Equivalent' },
    ],
    loadLineData,
    acWaveData,
    steps,
    finalAnswers: [
      { label: 'R1 / R2 (E24)', value: `${fmtOhm(inp.r1Std)} / ${fmtOhm(inp.r2Std)}` },
      {
        label: 'RC / RE (E24)',
        value:
          inp.re1Std !== undefined && inp.re2Std !== undefined
            ? `${fmtOhm(inp.rcStd)} / ${fmtOhm(inp.re1Std)} + ${fmtOhm(inp.re2Std)}`
            : `${fmtOhm(inp.rcStd)} / ${fmtOhm(inp.reStd)}`,
      },
      { label: 'Verified Q = (VCEQ, ICQ)', value: `Q = (${fmtV(dcVer.vce)}, ${fmtMa(dcVer.ic)})` },
      { label: 'Verified Av', value: `${acVer.avMid.toFixed(1)} V/V` },
    ],
    interpretation: `Using standard E24 resistors (\`R1 = ${fmtOhm(inp.r1Std)}\`, \`R2 = ${fmtOhm(inp.r2Std)}\`, \`RC = ${fmtOhm(inp.rcStd)}\`, \`RE = ${fmtOhm(inp.reStd)}\`), the verified DC operating point is \`Q = (VCEQ, ICQ) = (${fmtV(dcVer.vce)}, ${fmtMa(dcVer.ic)})\` in the active region with midband gain \`Av = ${acVer.avMid.toFixed(1)} V/V\` and input resistance \`Rin = ${fmtOhm(acVer.rIn)}\`.`,
    answerChecks: inp.answerChecks,
    variantSeed: inp.seed,
  };
}

export function buildLevel4Problem(index: number, seed = 0): Topic15Problem {
  const num = index + 1;

  switch (index) {
    // ------------------------------------------------------------------------
    // L4-P1: Design for a Specified DC Operating Point (Q-Point)
    // ------------------------------------------------------------------------
    case 0: {
      const v = pickVariant(
        [
          { vcc: 12, icMa: 2.0, vce: 6.0, ve: 1.5, beta: 100 },
          { vcc: 15, icMa: 2.5, vce: 7.5, ve: 1.5, beta: 120 },
          { vcc: 12, icMa: 1.5, vce: 6.0, ve: 1.2, beta: 100 },
        ],
        seed
      );
      const ic = v.icMa * 1e-3;
      const ie = ic * ((v.beta + 1) / v.beta);
      const ib = ic / v.beta;
      const reIdeal = v.ve / ie;
      const rcIdeal = (v.vcc - v.vce - v.ve) / ic;
      const reStd = nearestE24(reIdeal);
      const rcStd = nearestE24(rcIdeal);
      const vbTarget = ie * reStd + 0.7;
      const iDiv = 10 * ib;
      const r2Ideal = vbTarget / iDiv;
      const r1Ideal = (v.vcc - vbTarget) / (iDiv + ib);
      const r2Std = nearestE24(r2Ideal);
      const r1Std = nearestE24(r1Ideal);
      const dcVer = solveDcExact({ vcc: v.vcc, r1: r1Std, r2: r2Std, rc: rcStd, re: reStd, beta: v.beta });

      return assembleLevel4Problem({
        id: `t15-l4-p1-s${seed}`,
        numberInLevel: num,
        conceptTag: 'Q-Point Centered Design',
        title: 'Design a Voltage-Divider Biased CE Amplifier for a Specified DC Operating Point',
        statement: `Design a single-stage RC-coupled CE BJT amplifier from a \`VCC = ${v.vcc} V\` supply to establish a centered DC operating point at \`ICQ = ${v.icMa.toFixed(1)} mA\` and \`VCEQ = ${v.vce.toFixed(1)} V\` using a transistor with \`β = ${v.beta}\`. Use \`VE ≈ ${v.ve.toFixed(1)} V\` for bias stability and a stiff voltage divider (\`ID ≈ 10·IBQ\`). Select nearest standard E24 resistors and verify both the resulting Q-point and unloaded bypassed midband gain.`,
        specList: [
          { label: 'Supply Voltage VCC', value: fmtV(v.vcc, 0) },
          { label: 'Target Q-Point', value: `ICQ = ${v.icMa.toFixed(1)} mA, VCEQ = ${v.vce.toFixed(1)} V` },
          { label: 'Emitter Drop VE', value: `≈ ${fmtV(v.ve, 1)}` },
          { label: 'Transistor β', value: `${v.beta} (silicon NPN)` },
        ],
        requiredQuantities: [
          'Standard E24 resistors `RC`, `RE`, `R1`, `R2`',
          'Verified DC operating point `Q = (VCEQ, ICQ)` recalculated from E24 values',
          'Verified DC load-line graph and unloaded midband gain `Av`',
        ],
        assumptions: [
          'Silicon NPN transistor with `VBE = 0.7 V`, `VT = 25 mV`, Early effect neglected (`ro = ∞`).',
          'Stiff voltage divider chosen with bleeder current `ID = 10·IBQ` so `RTh ≤ 0.1·(β+1)·RE`.',
          'Emitter resistor `RE` is fully bypassed by `CE` at midband frequencies (`RL = ∞`, `Rsig = 0`).',
        ],
        keyFormulas: [
          'RE = VE / IEQ   |   RC = (VCC − VCEQ − VE) / ICQ',
          'VB = VE + 0.7 V   |   R2 = VB / (10·IBQ)   |   R1 = (VCC − VB) / (11·IBQ)',
          'Verify: VTh = VCC·R2/(R1+R2),  IBQ = (VTh − 0.7)/(RTh + (β+1)RE)',
        ],
        hint: 'Size `RE` from `VE / IEQ`, size `RC` from the remaining collector voltage drop `VCC − VCEQ − VE`, choose `ID = 10·IBQ` for `R1, R2`, round to E24, and re-solve with Thévenin equations.',
        topologyNote: 'A single-stage voltage-divider biased common-emitter RC-coupled topology with emitter bypass capacitor `CE` provides stable DC biasing and high midband gain.',
        vcc: v.vcc,
        beta: v.beta,
        targetIcMa: v.icMa,
        targetVce: v.vce,
        targetVe: v.ve,
        targetGainText: 'Max unloaded bypassed gain',
        rcIdeal,
        reIdeal,
        r1Ideal,
        r2Ideal,
        rcStd,
        reStd,
        r1Std,
        r2Std,
        hasCeBypass: true,
        answerChecks: [
          { id: 'rc', label: 'Selected collector resistor RC (E24)', symbol: 'RC', unit: 'kΩ', expected: roundTo(rcStd / 1e3, 2), relTol: 0.08, absTol: 0.2 },
          { id: 're', label: 'Selected emitter resistor RE (E24)', symbol: 'RE', unit: 'kΩ', expected: roundTo(reStd / 1e3, 2), relTol: 0.08, absTol: 0.1 },
          { id: 'icver', label: 'Verified collector current ICQ', symbol: 'ICQ', unit: 'mA', expected: roundTo(dcVer.ic * 1e3, 2), relTol: 0.06, absTol: 0.12 },
          { id: 'vcever', label: 'Verified VCEQ', symbol: 'VCEQ', unit: 'V', expected: roundTo(dcVer.vce, 2), relTol: 0.06, absTol: 0.3 },
        ],
        seed,
      });
    }

    // ------------------------------------------------------------------------
    // L4-P2: Design for Specified ICQ and Maximum Symmetrical Output Swing
    // ------------------------------------------------------------------------
    case 1: {
      const v = pickVariant(
        [
          { vcc: 15, icMa: 3.0, beta: 100 },
          { vcc: 18, icMa: 3.0, beta: 120 },
          { vcc: 12, icMa: 2.5, beta: 100 },
        ],
        seed
      );
      const ic = v.icMa * 1e-3;
      const ie = ic * ((v.beta + 1) / v.beta);
      const ib = ic / v.beta;
      const veTarget = 0.1 * v.vcc;
      const vceTarget = 0.45 * v.vcc;
      const reIdeal = veTarget / ie;
      const rcIdeal = (v.vcc - vceTarget - veTarget) / ic;
      const reStd = nearestE24(reIdeal);
      const rcStd = nearestE24(rcIdeal);
      const vbTarget = ie * reStd + 0.7;
      const iDiv = 10 * ib;
      const r2Ideal = vbTarget / iDiv;
      const r1Ideal = (v.vcc - vbTarget) / (iDiv + ib);
      const r2Std = nearestE24(r2Ideal);
      const r1Std = nearestE24(r1Ideal);
      const dcVer = solveDcExact({ vcc: v.vcc, r1: r1Std, r2: r2Std, rc: rcStd, re: reStd, beta: v.beta });

      return assembleLevel4Problem({
        id: `t15-l4-p2-s${seed}`,
        numberInLevel: num,
        conceptTag: 'Specified ICQ & Symmetrical Swing',
        title: 'Design an RC-Coupled CE Amplifier for Specified Collector Current and Symmetrical Swing',
        statement: `Design a bypassed RC-coupled CE amplifier operating from \`VCC = ${v.vcc} V\` with a specified DC collector current \`ICQ = ${v.icMa.toFixed(1)} mA\` (\`β = ${v.beta}\`). Apply standard textbook voltage-budgeting rules (\`VE ≈ 0.1·VCC\`, \`VCEQ ≈ 0.45·VCC\`, \`VRC ≈ 0.45·VCC\`) to maximize symmetrical output voltage swing. Choose standard E24 resistors and verify the Q-point and midband performance.`,
        specList: [
          { label: 'Supply VCC', value: fmtV(v.vcc, 0) },
          { label: 'Target Collector Current ICQ', value: `${v.icMa.toFixed(1)} mA` },
          { label: 'Voltage Budget', value: `VE ≈ ${fmtV(veTarget, 2)}, VCEQ ≈ ${fmtV(vceTarget, 2)}` },
          { label: 'Transistor β', value: `${v.beta}` },
        ],
        requiredQuantities: [
          'Voltage drops `VE`, `VRC`, `VB` and ideal `RE`, `RC`, `R1`, `R2`',
          'Standard E24 resistor set and recalculated `Q = (VCEQ, ICQ)`',
          'Verified DC load line and unloaded midband gain `Av`',
        ],
        assumptions: [
          'Textbook voltage partition: `VE = 0.1·VCC`, `VCEQ = 0.45·VCC`, `VRC = 0.45·VCC` places `Q` centrally on the DC load line.',
          'Silicon BJT (`VBE = 0.7 V`, `VT = 25 mV`, `ro = ∞`), divider current `ID = 10·IBQ`, `CE` fully bypasses `RE`.',
        ],
        keyFormulas: [
          'VE = 0.1·VCC   |   VCEQ = VRC = 0.45·VCC',
          'RE = VE / IEQ   |   RC = VRC / ICQ',
          'R2 = (VE + 0.7) / (10·IBQ)   |   R1 = (VCC − VB) / (11·IBQ)',
        ],
        hint: 'Partition `VCC` as 10% across `RE`, 45% across `RC`, and 45% across `VCEQ`, then calculate `RE` and `RC` directly from `ICQ`.',
        topologyNote: 'Voltage-divider biased CE stage with bypassed `RE`; the 10% / 45% / 45% DC budget maximizes undistorted collector voltage swing while preserving thermal bias stability.',
        vcc: v.vcc,
        beta: v.beta,
        targetIcMa: v.icMa,
        targetVce: vceTarget,
        targetVe: veTarget,
        targetGainText: 'Unloaded bypassed CE gain',
        rcIdeal,
        reIdeal,
        r1Ideal,
        r2Ideal,
        rcStd,
        reStd,
        r1Std,
        r2Std,
        hasCeBypass: true,
        answerChecks: [
          { id: 'rc', label: 'Collector resistor RC (E24)', symbol: 'RC', unit: 'kΩ', expected: roundTo(rcStd / 1e3, 2), relTol: 0.08, absTol: 0.15 },
          { id: 're', label: 'Emitter resistor RE (E24)', symbol: 'RE', unit: 'Ω', expected: reStd, relTol: 0.08, absTol: 40 },
          { id: 'icver', label: 'Verified ICQ', symbol: 'ICQ', unit: 'mA', expected: roundTo(dcVer.ic * 1e3, 2), relTol: 0.06, absTol: 0.15 },
        ],
        seed,
      });
    }

    // ------------------------------------------------------------------------
    // L4-P3: Low-Power 1 mA Preamplifier Resistor Selection & E24 Verification
    // ------------------------------------------------------------------------
    case 2: {
      const v = pickVariant(
        [
          { vcc: 12, icMa: 1.0, vce: 6.0, ve: 1.2, beta: 150 },
          { vcc: 9, icMa: 1.0, vce: 4.5, ve: 1.0, beta: 120 },
          { vcc: 12, icMa: 0.8, vce: 6.0, ve: 1.2, beta: 140 },
        ],
        seed
      );
      const ic = v.icMa * 1e-3;
      const ie = ic * ((v.beta + 1) / v.beta);
      const ib = ic / v.beta;
      const reIdeal = v.ve / ie;
      const rcIdeal = (v.vcc - v.vce - v.ve) / ic;
      const reStd = nearestE24(reIdeal);
      const rcStd = nearestE24(rcIdeal);
      const vbTarget = ie * reStd + 0.7;
      const iDiv = 10 * ib;
      const r2Ideal = vbTarget / iDiv;
      const r1Ideal = (v.vcc - vbTarget) / (iDiv + ib);
      const r2Std = nearestE24(r2Ideal);
      const r1Std = nearestE24(r1Ideal);
      const dcVer = solveDcExact({ vcc: v.vcc, r1: r1Std, r2: r2Std, rc: rcStd, re: reStd, beta: v.beta });
      const acVer = solveAcSmallSignal({ dc: dcVer, r1: r1Std, r2: r2Std, rc: rcStd, reTotal: reStd, reUnbypassed: 0, beta: v.beta });
      const pTotalMw = v.vcc * (dcVer.ic + v.vcc / (r1Std + r2Std)) * 1e3;

      return assembleLevel4Problem({
        id: `t15-l4-p3-s${seed}`,
        numberInLevel: num,
        conceptTag: 'Low-Power Stage & Divider Selection',
        title: 'Select RC, RE, R1, and R2 for a Low-Power 1 mA Preamplifier Stage',
        statement: `Design a low-power RC-coupled CE preamplifier operating from \`VCC = ${v.vcc} V\` with \`ICQ = ${v.icMa.toFixed(1)} mA\`, \`VCEQ = ${v.vce.toFixed(1)} V\`, \`VE = ${v.ve.toFixed(1)} V\`, and a high-gain silicon BJT (\`β = ${v.beta}\`). Calculate ideal values for \`RC\`, \`RE\`, \`R1\`, and \`R2\`, choose nearest E24 standard resistors, and verify the Q-point, input resistance \`Rin\`, and unloaded bypassed voltage gain.`,
        specList: [
          { label: 'Supply VCC', value: fmtV(v.vcc, 0) },
          { label: 'Target ICQ / VCEQ', value: `${v.icMa.toFixed(1)} mA / ${v.vce.toFixed(1)} V` },
          { label: 'Emitter Voltage VE', value: fmtV(v.ve, 1) },
          { label: 'Transistor β', value: `${v.beta}` },
        ],
        requiredQuantities: [
          'Standard E24 values for `RC`, `RE`, `R1`, `R2`',
          'Verified Q-point `Q = (VCEQ, ICQ)` and DC supply power `PDC`',
          'Verified `Rin` and unloaded midband gain `Av`',
        ],
        assumptions: [
          'Silicon BJT (`VBE = 0.7 V`, `VT = 25 mV`, `ro = ∞`).',
          'Divider bleeder current `ID = 10·IBQ` minimizes power consumption while keeping the divider stiff.',
          'Emitter fully bypassed by `CE` at midband.',
        ],
        keyFormulas: [
          'RE = VE / IEQ   |   RC = (VCC − VCEQ − VE) / ICQ',
          'R2 = VB / (10·IBQ)   |   R1 = (VCC − VB) / (11·IBQ)',
          'PDC ≈ VCC · [ICQ + VCC / (R1 + R2)]',
        ],
        hint: 'At low `ICQ = 1 mA` and high `β`, `IBQ` is very small (~7 µA), so `R1` and `R2` naturally fall in the tens to hundreds of kΩ range—giving higher `Rin` and lower DC power.',
        topologyNote: 'Low-current voltage-divider biased CE stage; higher resistor values simultaneously curb DC supply drain and preserve input resistance.',
        vcc: v.vcc,
        beta: v.beta,
        targetIcMa: v.icMa,
        targetVce: v.vce,
        targetVe: v.ve,
        targetGainText: 'High-gain low-power stage',
        rcIdeal,
        reIdeal,
        r1Ideal,
        r2Ideal,
        rcStd,
        reStd,
        r1Std,
        r2Std,
        hasCeBypass: true,
        extraSummaryRows: [
          {
            parameter: 'Total DC Supply Power PDC',
            target: 'Low power (< 25 mW)',
            verified: `${pTotalMw.toFixed(1)} mW`,
            status: 'Verified',
          },
        ],
        answerChecks: [
          { id: 'r1', label: 'Upper divider resistor R1 (E24)', symbol: 'R1', unit: 'kΩ', expected: roundTo(r1Std / 1e3, 0), relTol: 0.1, absTol: 12 },
          { id: 'r2', label: 'Lower divider resistor R2 (E24)', symbol: 'R2', unit: 'kΩ', expected: roundTo(r2Std / 1e3, 1), relTol: 0.1, absTol: 3 },
          { id: 'av', label: 'Verified unloaded gain Av', symbol: 'Av', unit: 'V/V', expected: roundTo(acVer.avMid, 1), relTol: 0.06, absTol: 10, checkSign: true },
        ],
        seed,
      });
    }

    // ------------------------------------------------------------------------
    // L4-P4: Design for a Specified Bypassed Midband Voltage Gain
    // ------------------------------------------------------------------------
    case 3: {
      const v = pickVariant(
        [
          { vcc: 12, targetAv: 120, icMa: 1.0, ve: 1.5, beta: 100 },
          { vcc: 15, targetAv: 150, icMa: 1.0, ve: 1.8, beta: 120 },
          { vcc: 12, targetAv: 100, icMa: 0.8, ve: 1.5, beta: 100 },
        ],
        seed
      );
      const ic = v.icMa * 1e-3;
      const ie = ic * ((v.beta + 1) / v.beta);
      const ib = ic / v.beta;
      const gmTarget = ic / 0.025;
      const rcIdeal = v.targetAv / gmTarget;
      const rcStd = nearestE24(rcIdeal);
      const reIdeal = v.ve / ie;
      const reStd = nearestE24(reIdeal);
      const vceTarget = v.vcc - ic * rcStd - ie * reStd;
      const vbTarget = ie * reStd + 0.7;
      const iDiv = 10 * ib;
      const r2Ideal = vbTarget / iDiv;
      const r1Ideal = (v.vcc - vbTarget) / (iDiv + ib);
      const r2Std = nearestE24(r2Ideal);
      const r1Std = nearestE24(r1Ideal);
      const dcVer = solveDcExact({ vcc: v.vcc, r1: r1Std, r2: r2Std, rc: rcStd, re: reStd, beta: v.beta });
      const acVer = solveAcSmallSignal({ dc: dcVer, r1: r1Std, r2: r2Std, rc: rcStd, reTotal: reStd, reUnbypassed: 0, beta: v.beta });

      return assembleLevel4Problem({
        id: `t15-l4-p4-s${seed}`,
        numberInLevel: num,
        conceptTag: 'Design for Specified Bypassed Gain',
        title: 'Design a Bypassed RC-Coupled CE Amplifier for a Specified Midband Voltage Gain',
        statement: `Design a bypassed RC-coupled CE amplifier from \`VCC = ${v.vcc} V\` (\`β = ${v.beta}\`, \`ro = ∞\`) to achieve an unloaded midband voltage gain \`Av ≈ −${v.targetAv} V/V\` at \`ICQ = ${v.icMa.toFixed(1)} mA\` with \`VE ≈ ${v.ve.toFixed(1)} V\`. Determine standard E24 values for \`RC\`, \`RE\`, \`R1\`, and \`R2\`, verify that the transistor remains well inside the active region, and recompute the exact verified gain.`,
        specList: [
          { label: 'Target Midband Gain', value: `Av ≈ −${v.targetAv} V/V (unloaded)` },
          { label: 'Supply VCC / β', value: `${v.vcc} V / ${v.beta}` },
          { label: 'Bias Current ICQ', value: `${v.icMa.toFixed(1)} mA` },
          { label: 'Emitter Drop VE', value: `≈ ${fmtV(v.ve, 1)}` },
        ],
        requiredQuantities: [
          'Required `RC` from `|Av| = gm·RC = (ICQ/VT)·RC`',
          'Bias resistors `RE`, `R1`, `R2` (standard E24)',
          'Verified active-region Q-point and verified voltage gain `Av`',
        ],
        assumptions: [
          'Unloaded bypassed CE stage: `|Av| = gm·RC = (ICQ·RC) / VT = VRC / 25 mV`.',
          `Note that \`VRC = |Av| · 25 mV = ${(v.targetAv * 0.025).toFixed(2)} V\`, which must leave adequate \`VCEQ\` headroom below \`VCC\`.`,
          'Silicon BJT (`VBE = 0.7 V`, `VT = 25 mV`, `ro = ∞`), stiff divider `ID = 10·IBQ`.',
        ],
        keyFormulas: [
          'gm = ICQ / VT   ⇒   RC = |Av| / gm = |Av| · VT / ICQ',
          'Check active headroom: VCEQ = VCC − VRC − VE > 2 V',
          'RE = VE / IEQ   |   R2 = VB / (10·IBQ)   |   R1 = (VCC − VB) / (11·IBQ)',
        ],
        hint: `Remember the fundamental bypassed CE identity \`|Av| = VRC / VT\`. Thus \`|Av| = ${v.targetAv}\` directly requires \`VRC = ${(v.targetAv * 0.025).toFixed(2)} V\`, so \`RC = VRC / ICQ\`.`,
        topologyNote: 'Fully bypassed RC-coupled CE amplifier; required voltage gain directly determines the DC drop `VRC = |Av|·VT`, so `ICQ` and `RC` must be co-selected to keep `VCEQ` safely centered.',
        vcc: v.vcc,
        beta: v.beta,
        targetIcMa: v.icMa,
        targetVce: vceTarget,
        targetVe: v.ve,
        targetGainText: `−${v.targetAv} V/V (±10%)`,
        rcIdeal,
        reIdeal,
        r1Ideal,
        r2Ideal,
        rcStd,
        reStd,
        r1Std,
        r2Std,
        hasCeBypass: true,
        answerChecks: [
          { id: 'rc', label: 'Selected collector resistor RC (E24)', symbol: 'RC', unit: 'kΩ', expected: roundTo(rcStd / 1e3, 2), relTol: 0.08, absTol: 0.25 },
          { id: 'vcever', label: 'Verified VCEQ', symbol: 'VCEQ', unit: 'V', expected: roundTo(dcVer.vce, 2), relTol: 0.06, absTol: 0.35 },
          { id: 'avver', label: 'Verified midband gain Av', symbol: 'Av', unit: 'V/V', expected: roundTo(acVer.avMid, 1), relTol: 0.07, absTol: 8, checkSign: true },
        ],
        seed,
      });
    }

    // ------------------------------------------------------------------------
    // L4-P5: Design an Unbypassed CE Amplifier for a Stabilized Gain
    // ------------------------------------------------------------------------
    case 4: {
      const v = pickVariant(
        [
          { vcc: 15, targetGain: 5.0, icMa: 2.0, re: 680, beta: 100 },
          { vcc: 15, targetGain: 4.0, icMa: 2.0, re: 820, beta: 120 },
          { vcc: 12, targetGain: 5.0, icMa: 1.5, re: 680, beta: 100 },
        ],
        seed
      );
      const ic = v.icMa * 1e-3;
      const ie = ic * ((v.beta + 1) / v.beta);
      const ib = ic / v.beta;
      const reSmall = 0.025 / ie;
      const reIdeal = v.re;
      const reStd = nearestE24(reIdeal);
      const rcIdeal = v.targetGain * (reStd + reSmall);
      const rcStd = nearestE24(rcIdeal);
      const veTarget = ie * reStd;
      const vceTarget = v.vcc - ic * rcStd - veTarget;
      const vbTarget = veTarget + 0.7;
      const iDiv = 10 * ib;
      const r2Ideal = vbTarget / iDiv;
      const r1Ideal = (v.vcc - vbTarget) / (iDiv + ib);
      const r2Std = nearestE24(r2Ideal);
      const r1Std = nearestE24(r1Ideal);
      const dcVer = solveDcExact({ vcc: v.vcc, r1: r1Std, r2: r2Std, rc: rcStd, re: reStd, beta: v.beta });
      const acVer = solveAcSmallSignal({ dc: dcVer, r1: r1Std, r2: r2Std, rc: rcStd, reTotal: reStd, reUnbypassed: reStd, beta: v.beta });

      return assembleLevel4Problem({
        id: `t15-l4-p5-s${seed}`,
        numberInLevel: num,
        conceptTag: 'Stabilized Unbypassed Gain Design',
        title: 'Design a Gain-Stabilized Unbypassed CE Amplifier for a Specified Voltage Gain',
        statement: `Design an unbypassed (no \`CE\`) RC-coupled CE amplifier from \`VCC = ${v.vcc} V\` (\`β = ${v.beta}\`) to deliver a stable unloaded voltage gain \`Av ≈ −${v.targetGain.toFixed(1)} V/V\` at \`ICQ = ${v.icMa.toFixed(1)} mA\`, starting with \`RE = ${fmtOhm(v.re)}\`. Select standard E24 values for \`RC\`, \`R1\`, and \`R2\`, and verify the DC Q-point, input resistance \`Rin\`, and exact hybrid-π gain.`,
        specList: [
          { label: 'Target Voltage Gain', value: `Av ≈ −${v.targetGain.toFixed(1)} V/V (unbypassed)` },
          { label: 'Supply VCC / ICQ', value: `${v.vcc} V / ${v.icMa.toFixed(1)} mA` },
          { label: 'Emitter Resistor RE', value: `${fmtOhm(v.re)} (unbypassed)` },
          { label: 'Transistor β', value: `${v.beta} (ro = ∞)` },
        ],
        requiredQuantities: [
          'Standard E24 collector resistor `RC` from `RC ≈ |Av|·(re + RE)`',
          'Standard E24 bias divider resistors `R1` and `R2`',
          'Verified Q-point, boosted `Rin`, and exact `Av`',
        ],
        assumptions: [
          'Unbypassed emitter resistor provides negative feedback so `Av = −β·RC / [rπ + (β+1)RE] ≈ −RC / (re + RE)`.',
          'Silicon BJT (`VBE = 0.7 V`, `VT = 25 mV`, `ro = ∞`), stiff divider `ID = 10·IBQ`, unloaded output (`RL = ∞`).',
        ],
        keyFormulas: [
          're = VT / IEQ   ⇒   RC = |Av| · (re + RE)',
          'VCEQ = VCC − ICQ·RC − IEQ·RE   (verify active region)',
          'Rib = rπ + (β+1)RE   |   Rin = R1 ∥ R2 ∥ Rib',
        ],
        hint: 'Include `re = VT / IEQ` when sizing `RC = |Av|·(re + RE)` so the exact gain lands right on target rather than slightly low.',
        topologyNote: 'Unbypassed RC-coupled CE stage: omitting `CE` locks the gain tightly to the resistor ratio `−RC / (re + RE)` while dramatically increasing `Rib`.',
        vcc: v.vcc,
        beta: v.beta,
        targetIcMa: v.icMa,
        targetVce: vceTarget,
        targetVe: veTarget,
        targetGainText: `−${v.targetGain.toFixed(1)} V/V (±8%)`,
        rcIdeal,
        reIdeal,
        r1Ideal,
        r2Ideal,
        rcStd,
        reStd,
        r1Std,
        r2Std,
        hasCeBypass: false,
        answerChecks: [
          { id: 'rc', label: 'Collector resistor RC (E24)', symbol: 'RC', unit: 'kΩ', expected: roundTo(rcStd / 1e3, 2), relTol: 0.08, absTol: 0.2 },
          { id: 'ri', label: 'Verified input resistance Rin', symbol: 'Rin', unit: 'kΩ', expected: roundTo(acVer.rIn / 1e3, 2), relTol: 0.06, absTol: 0.3 },
          { id: 'av', label: 'Verified exact gain Av', symbol: 'Av', unit: 'V/V', expected: roundTo(acVer.avMid, 2), relTol: 0.06, absTol: 0.25, checkSign: true },
        ],
        seed,
      });
    }

    // ------------------------------------------------------------------------
    // L4-P6: Partially Bypassed (Split-Emitter) Design Meeting Both DC & AC Specs
    // ------------------------------------------------------------------------
    case 5: {
      const v = pickVariant(
        [
          { vcc: 15, icMa: 2.0, vce: 6.5, ve: 2.0, targetGain: 20, beta: 100 },
          { vcc: 12, icMa: 2.0, vce: 5.5, ve: 1.5, targetGain: 15, beta: 120 },
          { vcc: 15, icMa: 1.5, vce: 7.0, ve: 1.8, targetGain: 25, beta: 100 },
        ],
        seed
      );
      const ic = v.icMa * 1e-3;
      const ie = ic * ((v.beta + 1) / v.beta);
      const ib = ic / v.beta;
      const reSmall = 0.025 / ie;
      const reTotalIdeal = v.ve / ie;
      const rcIdeal = (v.vcc - v.vce - v.ve) / ic;
      const rcStd = nearestE24(rcIdeal);
      const re1Ideal = rcStd / v.targetGain - reSmall;
      const re1Std = nearestE24(Math.max(47, re1Ideal));
      const re2Ideal = Math.max(100, reTotalIdeal - re1Std);
      const re2Std = nearestE24(re2Ideal);
      const reStd = re1Std + re2Std;
      const vbTarget = ie * reStd + 0.7;
      const iDiv = 10 * ib;
      const r2Ideal = vbTarget / iDiv;
      const r1Ideal = (v.vcc - vbTarget) / (iDiv + ib);
      const r2Std = nearestE24(r2Ideal);
      const r1Std = nearestE24(r1Ideal);
      const dcVer = solveDcExact({ vcc: v.vcc, r1: r1Std, r2: r2Std, rc: rcStd, re: reStd, beta: v.beta });
      const acVer = solveAcSmallSignal({ dc: dcVer, r1: r1Std, r2: r2Std, rc: rcStd, reTotal: reStd, reUnbypassed: re1Std, beta: v.beta });

      return assembleLevel4Problem({
        id: `t15-l4-p6-s${seed}`,
        numberInLevel: num,
        conceptTag: 'Split-Emitter Simultaneous DC + AC Design',
        title: 'Design a Partially Bypassed CE Amplifier Meeting Simultaneous Q-Point and Gain Specs',
        statement: `Design a split-emitter (\`RE = RE1 + RE2\`, with \`CE\` across \`RE2\`) RC-coupled CE amplifier from \`VCC = ${v.vcc} V\` (\`β = ${v.beta}\`) that simultaneously meets a DC bias target of \`ICQ = ${v.icMa.toFixed(1)} mA\`, \`VCEQ ≈ ${v.vce.toFixed(1)} V\`, \`VE ≈ ${v.ve.toFixed(1)} V\` AND an unloaded midband voltage gain \`Av ≈ −${v.targetGain} V/V\`. Select E24 values for \`RC\`, \`RE1\`, \`RE2\`, \`R1\`, and \`R2\`, and verify both DC Q-point and AC gain.`,
        specList: [
          { label: 'Supply VCC / β', value: `${v.vcc} V / ${v.beta}` },
          { label: 'DC Target Q-Point', value: `ICQ = ${v.icMa.toFixed(1)} mA, VCEQ ≈ ${v.vce.toFixed(1)} V, VE ≈ ${v.ve.toFixed(1)} V` },
          { label: 'AC Target Gain', value: `Av ≈ −${v.targetGain} V/V (unloaded)` },
          { label: 'Topology', value: 'Split emitter RE1 (AC) + RE2 (CE bypassed)' },
        ],
        requiredQuantities: [
          'Total `RE,DC` and `RC` from the DC bias specifications',
          'Unbypassed `RE1` from `|Av| ≈ RC / (re + RE1)` and remaining bypassed `RE2 = RE,DC − RE1`',
          'Standard E24 `R1, R2` and full DC + AC verification',
        ],
        assumptions: [
          'Splitting `RE` allows DC bias stability (`RE1 + RE2`) and midband gain (`RE1`) to be designed independently.',
          'Silicon BJT (`VBE = 0.7 V`, `VT = 25 mV`, `ro = ∞`), stiff divider `ID = 10·IBQ`.',
        ],
        keyFormulas: [
          'RE,DC = VE / IEQ   |   RC = (VCC − VCEQ − VE) / ICQ',
          'RE1 = (RC / |Av|) − re   |   RE2 = RE,DC − RE1',
          'Av = −β · RC / [rπ + (β + 1)·RE1]',
        ],
        hint: 'First design `RC` and total `RE,DC` for the DC Q-point; then solve `RE1 = RC / |Av| − re` and set `RE2 = RE,DC − RE1`.',
        topologyNote: 'Partially bypassed RC-coupled CE amplifier: `RE1` sets the exact AC gain and boosts `Rib`, while `RE2` (bypassed by `CE`) provides the remaining DC emitter drop.',
        vcc: v.vcc,
        beta: v.beta,
        targetIcMa: v.icMa,
        targetVce: v.vce,
        targetVe: v.ve,
        targetGainText: `−${v.targetGain} V/V (±10%)`,
        rcIdeal,
        reIdeal: reTotalIdeal,
        re1Ideal,
        re2Ideal,
        r1Ideal,
        r2Ideal,
        rcStd,
        reStd,
        re1Std,
        re2Std,
        r1Std,
        r2Std,
        hasCeBypass: true,
        answerChecks: [
          { id: 're1', label: 'Unbypassed emitter resistor RE1 (E24)', symbol: 'RE1', unit: 'Ω', expected: re1Std, relTol: 0.12, absTol: 25 },
          { id: 're2', label: 'Bypassed emitter resistor RE2 (E24)', symbol: 'RE2', unit: 'Ω', expected: re2Std, relTol: 0.1, absTol: 80 },
          { id: 'av', label: 'Verified midband gain Av', symbol: 'Av', unit: 'V/V', expected: roundTo(acVer.avMid, 1), relTol: 0.08, absTol: 1.5, checkSign: true },
        ],
        seed,
      });
    }

    // ------------------------------------------------------------------------
    // L4-P7: Design Meeting Minimum Input Resistance (Rin ≥ 10 kΩ) and Gain Spec
    // ------------------------------------------------------------------------
    case 6: {
      const v = pickVariant(
        [
          { vcc: 15, icMa: 1.0, ve: 2.0, vce: 7.0, targetRiK: 10, targetGain: 12, beta: 150 },
          { vcc: 15, icMa: 1.0, ve: 1.8, vce: 7.2, targetRiK: 12, targetGain: 10, beta: 160 },
          { vcc: 12, icMa: 0.8, ve: 1.6, vce: 5.8, targetRiK: 10, targetGain: 12, beta: 150 },
        ],
        seed
      );
      const ic = v.icMa * 1e-3;
      const ie = ic * ((v.beta + 1) / v.beta);
      const reSmall = 0.025 / ie;
      const reTotalIdeal = v.ve / ie;
      const rcIdeal = (v.vcc - v.vce - v.ve) / ic;
      const rcStd = nearestE24(rcIdeal);
      const re1Ideal = rcStd / v.targetGain - reSmall;
      const re1Std = nearestE24(Math.max(150, re1Ideal));
      const re2Ideal = Math.max(220, reTotalIdeal - re1Std);
      const re2Std = nearestE24(re2Ideal);
      const reStd = re1Std + re2Std;
      // Choose RB so that Rin = RB ∥ Rib comfortably exceeds targetRiK while remaining stiff (RTh <= 0.1*(beta+1)*reStd)
      const rbTarget = Math.min(0.095 * (v.beta + 1) * reStd, v.targetRiK * 1000 * 1.45);
      const vbTarget = ie * reStd + 0.7;
      // Since RB = R1 ∥ R2 and VTh/VCC = R2/(R1+R2) ≈ vbTarget/vcc => R2 ≈ RB / (1 - vbTarget/vcc), R1 ≈ RB / (vbTarget/vcc)
      const kDiv = vbTarget / v.vcc;
      const r1Ideal = rbTarget / kDiv;
      const r2Ideal = rbTarget / (1 - kDiv);
      const r1Std = nearestE24(r1Ideal);
      const r2Std = nearestE24(r2Ideal);
      const dcVer = solveDcExact({ vcc: v.vcc, r1: r1Std, r2: r2Std, rc: rcStd, re: reStd, beta: v.beta });
      const acVer = solveAcSmallSignal({ dc: dcVer, r1: r1Std, r2: r2Std, rc: rcStd, reTotal: reStd, reUnbypassed: re1Std, beta: v.beta });

      return assembleLevel4Problem({
        id: `t15-l4-p7-s${seed}`,
        numberInLevel: num,
        conceptTag: 'Minimum Input Resistance Design',
        title: 'Design a High-Input-Resistance CE Amplifier Meeting Both Rin and Gain Requirements',
        statement: `Design a split-emitter RC-coupled CE preamplifier from \`VCC = ${v.vcc} V\` (\`β = ${v.beta}\`, \`ICQ ≈ ${v.icMa.toFixed(1)} mA\`, \`VE ≈ ${v.ve.toFixed(1)} V\`, \`VCEQ ≈ ${v.vce.toFixed(1)} V\`) that achieves a minimum total input resistance \`Rin ≥ ${v.targetRiK} kΩ\` and unloaded voltage gain \`|Av| ≥ ${v.targetGain} V/V\`. Select E24 resistors and verify that both \`Rin\` and \`|Av|\` meet specifications.`,
        specList: [
          { label: 'Min Input Resistance Rin', value: `≥ ${v.targetRiK} kΩ` },
          { label: 'Target Voltage Gain', value: `|Av| ≈ ${v.targetGain} V/V` },
          { label: 'Supply VCC / β', value: `${v.vcc} V / ${v.beta}` },
          { label: 'Target Bias', value: `ICQ ≈ ${v.icMa.toFixed(1)} mA, VE ≈ ${v.ve.toFixed(1)} V` },
        ],
        requiredQuantities: [
          'Collector and split-emitter resistors `RC`, `RE1`, `RE2`',
          `High-value bias divider \`R1\`, \`R2\` keeping \`RB\` large enough for \`Rin ≥ ${v.targetRiK} kΩ\``,
          'Verified `Rib`, `Rin`, `Av`, and DC Q-point',
        ],
        assumptions: [
          `To achieve \`Rin ≥ ${v.targetRiK} kΩ\`, BOTH \`RB = R1 ∥ R2\` AND \`Rib = rπ + (β+1)RE1\` must exceed \`${v.targetRiK} kΩ\`.`,
          `Setting \`RB ≈ ${fmtOhm(rbTarget)}\` preserves both high \`Rin\` and stiff DC bias (\`(β+1)RE / RTh ≥ 10\`).`,
          'Silicon BJT (`VBE = 0.7 V`, `VT = 25 mV`, `ro = ∞`).',
        ],
        keyFormulas: [
          'Rib = rπ + (β + 1)·RE1   |   RB = R1 ∥ R2   |   Rin = RB ∥ Rib ≥ Rin(min)',
          'R1 = RB / (VB / VCC)   |   R2 = RB / (1 − VB / VCC)',
          'Av = −β · RC / [rπ + (β + 1)·RE1]',
        ],
        hint: 'Remember `Rin = RB ∥ Rib` is always smaller than `RB`. Choose `RB = R1 ∥ R2` at least 30–50% above `Rin(min)` while checking `RTh ≤ 0.1·(β+1)·RE`.',
        topologyNote: 'High-input-resistance split-emitter CE amplifier: moderate `RE1` lifts `Rib` far above `RB`, while elevated `R1, R2` keep `Rin` above the target floor.',
        vcc: v.vcc,
        beta: v.beta,
        targetIcMa: v.icMa,
        targetVce: v.vce,
        targetVe: v.ve,
        targetGainText: `−${v.targetGain} V/V`,
        rcIdeal,
        reIdeal: reTotalIdeal,
        re1Ideal,
        re2Ideal,
        r1Ideal,
        r2Ideal,
        rcStd,
        reStd,
        re1Std,
        re2Std,
        r1Std,
        r2Std,
        hasCeBypass: true,
        extraSummaryRows: [
          {
            parameter: `Input Resistance Spec (Rin ≥ ${v.targetRiK} kΩ)`,
            target: `≥ ${v.targetRiK} kΩ`,
            verified: fmtOhm(acVer.rIn),
            status: acVer.rIn >= v.targetRiK * 1000 ? 'Pass' : 'Near Target',
          },
        ],
        answerChecks: [
          { id: 'ri', label: 'Verified total input resistance Rin', symbol: 'Rin', unit: 'kΩ', expected: roundTo(acVer.rIn / 1e3, 2), relTol: 0.08, absTol: 0.6 },
          { id: 'av', label: 'Verified voltage gain Av', symbol: 'Av', unit: 'V/V', expected: roundTo(acVer.avMid, 1), relTol: 0.08, absTol: 1.0, checkSign: true },
          { id: 'ic', label: 'Verified ICQ', symbol: 'ICQ', unit: 'mA', expected: roundTo(dcVer.ic * 1e3, 2), relTol: 0.08, absTol: 0.1 },
        ],
        seed,
      });
    }

    // ------------------------------------------------------------------------
    // L4-P8: Loaded CE Amplifier Design Driving RL with Rout Constraint
    // ------------------------------------------------------------------------
    case 7: {
      const v = pickVariant(
        [
          { vcc: 12, rl: 4700, roMax: 2700, targetAv: 80, ve: 1.2, beta: 100 },
          { vcc: 15, rl: 5600, roMax: 3300, targetAv: 100, ve: 1.5, beta: 120 },
          { vcc: 12, rl: 3900, roMax: 2200, targetAv: 70, ve: 1.2, beta: 100 },
        ],
        seed
      );
      const rcStd = nearestE24(v.roMax);
      const rLoadAc = parallel(rcStd, v.rl);
      const gmReq = v.targetAv / rLoadAc;
      const icIdeal = gmReq * 0.025;
      const ieIdeal = icIdeal * ((v.beta + 1) / v.beta);
      const ibIdeal = icIdeal / v.beta;
      const reIdeal = v.ve / ieIdeal;
      const reStd = nearestE24(reIdeal);
      const vceTarget = v.vcc - icIdeal * rcStd - ieIdeal * reStd;
      const vbTarget = ieIdeal * reStd + 0.7;
      const iDiv = 10 * ibIdeal;
      const r2Ideal = vbTarget / iDiv;
      const r1Ideal = (v.vcc - vbTarget) / (iDiv + ibIdeal);
      const r2Std = nearestE24(r2Ideal);
      const r1Std = nearestE24(r1Ideal);
      const dcVer = solveDcExact({ vcc: v.vcc, r1: r1Std, r2: r2Std, rc: rcStd, re: reStd, beta: v.beta });
      const acVer = solveAcSmallSignal({ dc: dcVer, r1: r1Std, r2: r2Std, rc: rcStd, reTotal: reStd, reUnbypassed: 0, beta: v.beta, rl: v.rl });

      return assembleLevel4Problem({
        id: `t15-l4-p8-s${seed}`,
        numberInLevel: num,
        conceptTag: 'Loaded Amplifier & Rout Constraint Design',
        title: 'Design a Loaded RC-Coupled CE Amplifier for Specified Loaded Gain and Output Resistance',
        statement: `Design a bypassed RC-coupled CE amplifier powered by \`VCC = ${v.vcc} V\` (\`β = ${v.beta}\`, \`ro = ∞\`) to drive a load \`RL = ${fmtOhm(v.rl)}\` with loaded midband voltage gain \`Avmid ≈ −${v.targetAv} V/V\` and output resistance \`Rout ≤ ${fmtOhm(v.roMax)}\`. Use \`VE ≈ ${v.ve.toFixed(1)} V\` for bias stability. Select E24 values for \`RC\`, \`RE\`, \`R1\`, and \`R2\`, and verify \`Rout\`, Q-point, and loaded gain.`,
        specList: [
          { label: 'Load Resistance RL', value: fmtOhm(v.rl) },
          { label: 'Max Output Resistance Rout', value: `≤ ${fmtOhm(v.roMax)}` },
          { label: 'Target Loaded Gain Avmid', value: `≈ −${v.targetAv} V/V` },
          { label: 'Supply VCC / β', value: `${v.vcc} V / ${v.beta}` },
        ],
        requiredQuantities: [
          `Collector resistor \`RC\` from \`Rout ≤ ${fmtOhm(v.roMax)}\``,
          'Required `ICQ` from `|Avmid| = (ICQ / VT) · (RC ∥ RL)`',
          'Standard E24 `RE`, `R1`, `R2` and verified Q-point & loaded gain',
        ],
        assumptions: [
          `Output resistance of a bypassed CE stage (neglecting \`ro\`) is \`Rout = RC\`, so choosing \`RC = ${fmtOhm(rcStd)}\` directly satisfies \`Rout ≤ ${fmtOhm(v.roMax)}\`.`,
          'Required transconductance `gm = |Avmid| / (RC ∥ RL)` sets the minimum DC collector current `ICQ = gm · VT`.',
          'Silicon BJT (`VBE = 0.7 V`, `VT = 25 mV`), stiff divider `ID = 10·IBQ`.',
        ],
        keyFormulas: [
          'Rout = RC ≤ Rout(max)   |   R\'L = RC ∥ RL',
          'gm = |Avmid| / R\'L   ⇒   ICQ = gm · VT',
          'RE = VE / IEQ   |   VCEQ = VCC − ICQ·RC − IEQ·RE',
        ],
        hint: 'Set `RC` directly to the maximum allowed `Rout` (which maximizes `RC ∥ RL`), then solve `ICQ = |Avmid| · VT / (RC ∥ RL)`.',
        topologyNote: 'Loaded bypassed RC-coupled CE stage: the `Rout` specification pins `RC`, and the loaded gain specification pins `ICQ`.',
        vcc: v.vcc,
        beta: v.beta,
        targetIcMa: icIdeal * 1e3,
        targetVce: vceTarget,
        targetVe: v.ve,
        targetGainText: `−${v.targetAv} V/V across ${fmtOhm(v.rl)}`,
        rcIdeal: v.roMax,
        reIdeal,
        r1Ideal,
        r2Ideal,
        rcStd,
        reStd,
        r1Std,
        r2Std,
        rl: v.rl,
        hasCeBypass: true,
        extraSummaryRows: [
          {
            parameter: `Output Resistance Limit (≤ ${fmtOhm(v.roMax)})`,
            target: `≤ ${fmtOhm(v.roMax)}`,
            verified: fmtOhm(acVer.rOut),
            status: acVer.rOut <= v.roMax ? 'Pass' : 'Check',
          },
        ],
        answerChecks: [
          { id: 'icreq', label: 'Verified collector current ICQ', symbol: 'ICQ', unit: 'mA', expected: roundTo(dcVer.ic * 1e3, 2), relTol: 0.08, absTol: 0.12 },
          { id: 'ro', label: 'Verified output resistance Rout', symbol: 'Rout', unit: 'kΩ', expected: roundTo(acVer.rOut / 1e3, 2), relTol: 0.05, absTol: 0.1 },
          { id: 'avmid', label: 'Verified loaded gain Avmid', symbol: 'Avmid', unit: 'V/V', expected: roundTo(acVer.avMid, 1), relTol: 0.08, absTol: 6, checkSign: true },
        ],
        seed,
      });
    }

    // ------------------------------------------------------------------------
    // L4-P9: β-Tolerant Design (ICQ Shift < 10% across 3× β Variation)
    // ------------------------------------------------------------------------
    case 8: {
      const v = pickVariant(
        [
          { vcc: 12, icMa: 2.0, vce: 5.5, ve: 1.5, betaMin: 80, betaMax: 240 },
          { vcc: 15, icMa: 2.5, vce: 7.0, ve: 2.0, betaMin: 100, betaMax: 300 },
          { vcc: 12, icMa: 1.5, vce: 6.0, ve: 1.5, betaMin: 75, betaMax: 225 },
        ],
        seed
      );
      const betaNom = Math.round(Math.sqrt(v.betaMin * v.betaMax));
      const ic = v.icMa * 1e-3;
      const ie = ic * ((betaNom + 1) / betaNom);
      const reIdeal = v.ve / ie;
      const rcIdeal = (v.vcc - v.vce - v.ve) / ic;
      const reStd = nearestE24(reIdeal);
      const rcStd = nearestE24(rcIdeal);
      // Enforce RTh <= 0.08 * betaMin * reStd so ΔIC across betaMin..betaMax is well under 10%
      const rThTarget = 0.08 * v.betaMin * reStd;
      const vbTarget = ie * reStd + 0.7;
      const kDiv = vbTarget / v.vcc;
      const r1Ideal = rThTarget / kDiv;
      const r2Ideal = rThTarget / (1 - kDiv);
      const r1Std = nearestE24(r1Ideal);
      const r2Std = nearestE24(r2Ideal);
      const dcMin = solveDcExact({ vcc: v.vcc, r1: r1Std, r2: r2Std, rc: rcStd, re: reStd, beta: v.betaMin });
      const dcMax = solveDcExact({ vcc: v.vcc, r1: r1Std, r2: r2Std, rc: rcStd, re: reStd, beta: v.betaMax });
      const pctShift = ((dcMax.ic - dcMin.ic) / dcMin.ic) * 100;

      return assembleLevel4Problem({
        id: `t15-l4-p9-s${seed}`,
        numberInLevel: num,
        conceptTag: 'β-Tolerant Bias Stabilization Design',
        title: 'Design a β-Tolerant CE Amplifier with Less Than 10% Q-Point Drift Across 3× β Spread',
        statement: `Production transistors exhibit wide current-gain spread from \`βmin = ${v.betaMin}\` to \`βmax = ${v.betaMax}\`. Design a bypassed RC-coupled CE amplifier from \`VCC = ${v.vcc} V\` targeting \`ICQ ≈ ${v.icMa.toFixed(1)} mA\`, \`VCEQ ≈ ${v.vce.toFixed(1)} V\`, and \`VE ≈ ${v.ve.toFixed(1)} V\` such that \`ICQ\` varies by less than \`10%\` across the entire \`β\` range. Select E24 resistors and verify both \`Q(βmin)\` and \`Q(βmax)\` on the DC load line.`,
        specList: [
          { label: 'Supply VCC', value: fmtV(v.vcc, 0) },
          { label: 'β Spread', value: `${v.betaMin} to ${v.betaMax} (3× variation)` },
          { label: 'Target Q-Point', value: `ICQ ≈ ${v.icMa.toFixed(1)} mA, VCEQ ≈ ${v.vce.toFixed(1)} V, VE ≈ ${v.ve.toFixed(1)} V` },
          { label: 'Stability Limit', value: 'ΔICQ / ICQ(min) < 10%' },
        ],
        requiredQuantities: [
          'Maximum allowable `RTh ≤ 0.1 · βmin · RE` for `< 10%` current drift',
          'Standard E24 `RC`, `RE`, `R1`, `R2`',
          'Verified `Q(βmin)`, `Q(βmax)`, and exact percentage shift `%ΔICQ`',
        ],
        assumptions: [
          'Enforcing `RTh ≤ 0.08 · βmin · RE` guarantees the emitter term `(β+1)RE` dominates the denominator of `IBQ` even at worst-case `βmin`.',
          'Silicon BJT (`VBE = 0.7 V`, `VT = 25 mV`, `ro = ∞`), bypassed `RE`.',
        ],
        keyFormulas: [
          'RTh(max) ≤ 0.08 · βmin · RE   (stiffness criterion at βmin)',
          'R1 = RTh / (VB / VCC)   |   R2 = RTh / (1 − VB / VCC)',
          '%ΔICQ = [(ICQ(βmax) − ICQ(βmin)) / ICQ(βmin)] × 100%',
        ],
        hint: 'Apply the stiffness rule at `βmin` (not `βmax`!): set `RTh ≤ 0.08 · βmin · RE`, solve `R1` and `R2`, then verify exact `ICQ` at both `βmin` and `βmax`.',
        topologyNote: 'Stiff voltage-divider CE stage designed specifically for production `β` immunity; both corner Q-points are plotted on the DC load line below.',
        vcc: v.vcc,
        beta: v.betaMin,
        secondaryBeta: v.betaMax,
        targetIcMa: v.icMa,
        targetVce: v.vce,
        targetVe: v.ve,
        targetGainText: 'High bypassed gain (verified at βmin)',
        rcIdeal,
        reIdeal,
        r1Ideal,
        r2Ideal,
        rcStd,
        reStd,
        r1Std,
        r2Std,
        hasCeBypass: true,
        extraVerificationNote: `At \`βmax = ${v.betaMax}\`, \`Q = (VCEQ, ICQ) = (${fmtV(dcMax.vce)}, ${fmtMa(dcMax.ic)})\`, giving a shift of only \`+${pctShift.toFixed(1)}%\` (well below the 10% limit).`,
        extraSummaryRows: [
          {
            parameter: `Q-Point at βmax = ${v.betaMax} (VCEQ, ICQ)`,
            target: 'Active region',
            verified: `Q = (${fmtV(dcMax.vce)}, ${fmtMa(dcMax.ic)})`,
            status: 'Pass',
          },
          {
            parameter: 'Collector Current Drift (%ΔICQ)',
            target: '< 10%',
            verified: `+${pctShift.toFixed(1)}%`,
            status: pctShift < 10 ? 'Pass' : 'Review',
          },
        ],
        answerChecks: [
          { id: 'icmin', label: `Verified ICQ at β = ${v.betaMin}`, symbol: 'ICQ(min)', unit: 'mA', expected: roundTo(dcMin.ic * 1e3, 2), relTol: 0.06, absTol: 0.12 },
          { id: 'icmax', label: `Verified ICQ at β = ${v.betaMax}`, symbol: 'ICQ(max)', unit: 'mA', expected: roundTo(dcMax.ic * 1e3, 2), relTol: 0.06, absTol: 0.12 },
          { id: 'drift', label: 'Percentage shift %ΔICQ', symbol: '%ΔICQ', unit: '%', expected: roundTo(pctShift, 1), relTol: 0.15, absTol: 1.2 },
        ],
        seed,
      });
    }

    // ------------------------------------------------------------------------
    // L4-P10: Complete Design + Component Variation (±5% Tolerance) Analysis
    // ------------------------------------------------------------------------
    default: {
      const v = pickVariant(
        [
          { vcc: 12, icMa: 2.0, vce: 5.5, ve: 1.5, targetGain: 10, rl: 10000, beta: 100 },
          { vcc: 15, icMa: 2.0, vce: 7.0, ve: 1.8, targetGain: 12, rl: 12000, beta: 120 },
          { vcc: 12, icMa: 1.5, vce: 6.0, ve: 1.5, targetGain: 10, rl: 10000, beta: 110 },
        ],
        seed
      );
      const ic = v.icMa * 1e-3;
      const ie = ic * ((v.beta + 1) / v.beta);
      const ib = ic / v.beta;
      const reSmall = 0.025 / ie;
      const reTotalIdeal = v.ve / ie;
      const rcIdeal = (v.vcc - v.vce - v.ve) / ic;
      const rcStd = nearestE24(rcIdeal);
      const rLoadAc = parallel(rcStd, v.rl);
      const re1Ideal = rLoadAc / v.targetGain - reSmall;
      const re1Std = nearestE24(Math.max(100, re1Ideal));
      const re2Ideal = Math.max(220, reTotalIdeal - re1Std);
      const re2Std = nearestE24(re2Ideal);
      const reStd = re1Std + re2Std;
      const vbTarget = ie * reStd + 0.7;
      const iDiv = 10 * ib;
      const r2Ideal = vbTarget / iDiv;
      const r1Ideal = (v.vcc - vbTarget) / (iDiv + ib);
      const r2Std = nearestE24(r2Ideal);
      const r1Std = nearestE24(r1Ideal);

      const dcNom = solveDcExact({ vcc: v.vcc, r1: r1Std, r2: r2Std, rc: rcStd, re: reStd, beta: v.beta });
      const acNom = solveAcSmallSignal({
        dc: dcNom,
        r1: r1Std,
        r2: r2Std,
        rc: rcStd,
        reTotal: reStd,
        reUnbypassed: re1Std,
        beta: v.beta,
        rl: v.rl,
      });

      // Worst-case high-IC corner: R1 -5%, R2 +5%, RE -5%, RC +5%
      const dcHigh = solveDcExact({
        vcc: v.vcc,
        r1: r1Std * 0.95,
        r2: r2Std * 1.05,
        rc: rcStd * 1.05,
        re: reStd * 0.95,
        beta: v.beta,
      });
      const acHigh = solveAcSmallSignal({
        dc: dcHigh,
        r1: r1Std * 0.95,
        r2: r2Std * 1.05,
        rc: rcStd * 1.05,
        reTotal: reStd * 0.95,
        reUnbypassed: re1Std * 0.95,
        beta: v.beta,
        rl: v.rl,
      });

      return assembleLevel4Problem({
        id: `t15-l4-p10-s${seed}`,
        numberInLevel: num,
        conceptTag: 'Complete Design & ±5% Component Sensitivity',
        title: 'Complete Loaded CE Amplifier Design and Worst-Case ±5% Resistor Tolerance Verification',
        statement: `Design a loaded, partially bypassed RC-coupled CE amplifier from \`VCC = ${v.vcc} V\` (\`β = ${v.beta}\`, \`RL = ${fmtOhm(v.rl)}\`) targeting \`ICQ ≈ ${v.icMa.toFixed(1)} mA\`, \`VCEQ ≈ ${v.vce.toFixed(1)} V\`, \`VE ≈ ${v.ve.toFixed(1)} V\`, and loaded voltage gain \`Avmid ≈ −${v.targetGain} V/V\`. After selecting 5% E24 resistors, analyze the worst-case high-current tolerance corner (\`R1 −5%\`, \`R2 +5%\`, \`RE −5%\`, \`RC +5%\`) to verify that the transistor remains safely in the active region.`,
        specList: [
          { label: 'Supply VCC / Load RL', value: `${v.vcc} V / ${fmtOhm(v.rl)}` },
          { label: 'Nominal Q-Point Target', value: `ICQ ≈ ${v.icMa.toFixed(1)} mA, VCEQ ≈ ${v.vce.toFixed(1)} V` },
          { label: 'Target Loaded Gain', value: `Avmid ≈ −${v.targetGain} V/V` },
          { label: 'Tolerance Corner', value: '5% resistors (R1 −5%, R2 +5%, RE −5%, RC +5%)' },
        ],
        requiredQuantities: [
          'Nominal E24 design (`RC`, `RE1`, `RE2`, `R1`, `R2`) and nominal verified Q-point & `Avmid`',
          'Worst-case high-current corner `ICQ(wc)` and `VCEQ(wc)` under ±5% resistor tolerances',
          'Active-region margin and worst-case midband gain `Av(wc)`',
        ],
        assumptions: [
          'Standard 5% carbon/metal-film E24 resistors (`±5%` manufacturing tolerance).',
          'Worst-case high-current / lowest-`VCEQ` corner occurs when `R1` is −5%, `R2` is +5% (raising `VTh`), `RE` is −5% (raising `ICQ`), and `RC` is +5% (maximizing `ICQ·RC` drop).',
          'Silicon BJT (`VBE = 0.7 V`, `VT = 25 mV`, `ro = ∞`).',
        ],
        keyFormulas: [
          'RE1 = (RC ∥ RL) / |Avmid| − re   |   RE2 = RE,DC − RE1',
          'Worst-case VTh(max) = VCC · (1.05·R2) / (0.95·R1 + 1.05·R2)',
          'Verify VCEQ(wc) = VCC − ICQ(wc)·(1.05·RC) − IEQ(wc)·(0.95·RE) > 1.5 V',
        ],
        hint: 'First complete the nominal E24 split-emitter design, then apply the 0.95 / 1.05 multipliers in the worst-case direction that pushes `Q` closest to saturation.',
        topologyNote: 'Complete loaded split-emitter CE amplifier with worst-case tolerance verification—representing full university design-project rigor.',
        vcc: v.vcc,
        beta: v.beta,
        targetIcMa: v.icMa,
        targetVce: v.vce,
        targetVe: v.ve,
        targetGainText: `−${v.targetGain} V/V across ${fmtOhm(v.rl)}`,
        rcIdeal,
        reIdeal: reTotalIdeal,
        re1Ideal,
        re2Ideal,
        r1Ideal,
        r2Ideal,
        rcStd,
        reStd,
        re1Std,
        re2Std,
        r1Std,
        r2Std,
        rl: v.rl,
        hasCeBypass: true,
        extraVerificationNote: `Under the worst-case ±5% resistor corner, \`ICQ(wc) = ${fmtMa(dcHigh.ic)}\` and \`VCEQ(wc) = ${fmtV(dcHigh.vce)}\` (${dcHigh.region} region), leaving \`${(dcHigh.vce - 0.2).toFixed(2)} V\` above saturation.`,
        extraSummaryRows: [
          {
            parameter: 'Worst-Case ±5% ICQ(wc)',
            target: 'Bounded',
            verified: fmtMa(dcHigh.ic),
            status: `+${(((dcHigh.ic - dcNom.ic) / dcNom.ic) * 100).toFixed(1)}% vs nom`,
          },
          {
            parameter: 'Worst-Case ±5% VCEQ(wc)',
            target: '> 1.5 V (Active)',
            verified: fmtV(dcHigh.vce),
            status: dcHigh.vce > 1.5 ? 'Pass (Active)' : 'Tight Margin',
          },
          {
            parameter: 'Worst-Case ±5% Gain Av(wc)',
            target: 'Stable near target',
            verified: `${acHigh.avMid.toFixed(1)} V/V`,
            status: 'Verified',
          },
        ],
        answerChecks: [
          { id: 'avnom', label: 'Nominal verified gain Avmid', symbol: 'Avmid', unit: 'V/V', expected: roundTo(acNom.avMid, 1), relTol: 0.08, absTol: 0.9, checkSign: true },
          { id: 'icwc', label: 'Worst-case ±5% collector current ICQ(wc)', symbol: 'ICQ(wc)', unit: 'mA', expected: roundTo(dcHigh.ic * 1e3, 2), relTol: 0.08, absTol: 0.15 },
          { id: 'vcewc', label: 'Worst-case ±5% VCEQ(wc)', symbol: 'VCEQ(wc)', unit: 'V', expected: roundTo(dcHigh.vce, 2), relTol: 0.08, absTol: 0.35 },
        ],
        seed,
      });
    }
  }
}

// ============================================================================
// UNIFIED LEVEL METADATA & PROBLEM RESOLVER (40 PROBLEMS TOTAL)
// ============================================================================

export interface LevelMeta {
  level: ProblemLevel;
  shortLabel: string;
  title: string;
  subtitle: string;
  objective: string;
  count: number;
}

export const TOPIC15_LEVELS: LevelMeta[] = [
  {
    level: 1,
    shortLabel: 'Level 1',
    title: 'Level 1 – Basic',
    subtitle: 'Direct Formula-Based DC Calculations',
    objective:
      'Calculate individual DC electrical parameters (VB, VE, IB, IC, IE, VC, VCE) of a voltage-divider biased common-emitter BJT amplifier using direct Ohm’s law, KVL, and current-gain relations.',
    count: 10,
  },
  {
    level: 2,
    shortLabel: 'Level 2',
    title: 'Level 2 – Intermediate',
    subtitle: 'Complete DC Bias & Operating Point Analysis',
    objective:
      'Analyse the complete DC operating point using Thévenin equivalents, base-current loading, DC load-line construction, operating region identification (active, saturation, cutoff), and β or thermal drift.',
    count: 10,
  },
  {
    level: 3,
    shortLabel: 'Level 3',
    title: 'Level 3 – Advanced',
    subtitle: 'AC Small-Signal Midband Amplifier Analysis',
    objective:
      'Evaluate midband hybrid-π small-signal parameters (gm, rπ, ro), distinguish transistor base resistance (Rib) from amplifier input resistance (Rin), calculate Rout, Av, Avs, and analyse emitter bypassing.',
    count: 10,
  },
  {
    level: 4,
    shortLabel: 'Level 4',
    title: 'Level 4 – Design & Application',
    subtitle: 'Complete Single-Stage RC-Coupled Amplifier Design',
    objective:
      'Design single-stage voltage-divider biased CE RC-coupled BJT amplifiers from DC and AC specifications, select standard E24 resistors, and re-verify the Q-point, load line, and midband gain.',
    count: 10,
  },
];

export function getTopic15Problem(
  level: ProblemLevel,
  index: number,
  seed = 0
): Topic15Problem {
  const safeIndex = Math.max(0, Math.min(9, index));
  switch (level) {
    case 1:
      return buildLevel1Problem(safeIndex, seed);
    case 2:
      return buildLevel2Problem(safeIndex, seed);
    case 3:
      return buildLevel3Problem(safeIndex, seed);
    case 4:
      return buildLevel4Problem(safeIndex, seed);
  }
}
