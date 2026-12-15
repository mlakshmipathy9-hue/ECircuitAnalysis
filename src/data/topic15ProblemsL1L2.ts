import {
  CircuitConfig,
  LoadLinePlotData,
  SolutionStep,
  Topic15Problem,
  fmtMa,
  fmtOhm,
  fmtUa,
  fmtV,
  roundTo,
  solveDcExact,
} from './topic15Engine';

// Deterministic variant picker for "Practice a Similar Problem"
function pick<T>(arr: T[], seed: number): T {
  return arr[((seed % arr.length) + arr.length) % arr.length];
}

// ============================================================================
// LEVEL 1 – BASIC (10 DIRECT FORMULA-BASED DC PROBLEMS)
// ============================================================================

export function buildLevel1Problem(index: number, seed = 0): Topic15Problem {
  switch (index) {
    case 0: {
      // 1. Base voltage calculation (unloaded voltage divider)
      const vcc = pick([12, 15, 18, 10], seed);
      const r1 = pick([33000, 47000, 39000, 27000], seed);
      const r2 = pick([10000, 12000, 10000, 8200], seed);
      const vb = vcc * (r2 / (r1 + r2));
      const circuit: CircuitConfig = {
        vcc,
        r1,
        r2,
        rc: 2200,
        re: 1000,
        annotations: { vb: 'VB = ?' },
      };
      return {
        id: 't15-l1-1',
        level: 1,
        numberInLevel: 1,
        conceptTag: 'Base Voltage (VB)',
        title: 'Base Voltage Calculation in a Voltage-Divider Network',
        statement: `In a voltage-divider biased common-emitter BJT circuit, the supply voltage is \`VCC = ${vcc} V\`, upper divider resistor \`R1 = ${fmtOhm(r1)}\`, and lower divider resistor \`R2 = ${fmtOhm(r2)}\`. Assuming negligible base current loading (\`IB ≈ 0\`), calculate the DC base voltage \`VB\`.`,
        givenData: [
          { label: 'Supply Voltage VCC', value: `${vcc} V` },
          { label: 'Upper Bias Resistor R1', value: fmtOhm(r1) },
          { label: 'Lower Bias Resistor R2', value: fmtOhm(r2) },
        ],
        requiredQuantities: ['DC Base Voltage `VB` (in V)'],
        assumptions: [
          'Stiff voltage divider approximation: base current loading is negligible (`IB ≈ 0`).',
          'DC steady-state operation.',
        ],
        keyFormulas: ['VB = VCC · [ R2 / (R1 + R2) ]'],
        hint: 'Treat `R1` and `R2` as a simple resistive voltage divider across `VCC`, taking the voltage across `R2` to ground.',
        circuit,
        primaryDiagram: 'simple-dc',
        primaryDiagramTitle: 'Voltage-Divider Biased CE BJT Circuit (DC)',
        steps: [
          {
            stepNumber: 1,
            heading: 'Identify Given Quantities',
            explanation: `We are given \`VCC = ${vcc} V\`, \`R1 = ${fmtOhm(r1)}\`, and \`R2 = ${fmtOhm(r2)}\`, with negligible base current loading.`,
          },
          {
            stepNumber: 2,
            heading: 'Select the Voltage-Divider Formula',
            formula: 'VB = VCC · [ R2 / (R1 + R2) ]',
            explanation:
              'Because base current is neglected at the basic level, `R1` and `R2` carry the same divider current and divide `VCC` directly.',
          },
          {
            stepNumber: 3,
            heading: 'Substitute Values and Calculate',
            formula: `VB = ${vcc} × [ ${fmtOhm(r2)} / (${fmtOhm(r1)} + ${fmtOhm(r2)}) ] = ${vb.toFixed(2)} V`,
            explanation: `The total divider resistance is \`${fmtOhm(r1 + r2)}\`, so \`R2\` drops \`${((r2 / (r1 + r2)) * 100).toFixed(1)}%\` of \`VCC\`, giving \`VB = ${vb.toFixed(2)} V\`.`,
          },
        ],
        finalAnswers: [{ label: 'Base Voltage VB', value: fmtV(vb, 2) }],
        interpretation: `A base voltage of \`${vb.toFixed(2)} V\` safely exceeds the silicon base-emitter turn-on threshold (\`0.7 V\`), allowing forward biasing of the base-emitter junction.`,
        answerChecks: [
          {
            id: 'vb',
            label: 'Base Voltage',
            symbol: 'VB',
            unit: 'V',
            expected: roundTo(vb, 2),
            relTol: 0.025,
            absTol: 0.05,
          },
        ],
        variantSeed: seed,
      };
    }

    case 1: {
      // 2. Emitter voltage calculation
      const vb = pick([2.8, 3.2, 2.4, 3.6], seed);
      const vbe = 0.7;
      const ve = vb - vbe;
      const circuit: CircuitConfig = {
        vcc: 12,
        rc: 2200,
        re: 1000,
        vbe,
        annotations: { vb: `VB = ${vb.toFixed(1)} V`, ve: 'VE = ?' },
      };
      return {
        id: 't15-l1-2',
        level: 1,
        numberInLevel: 2,
        conceptTag: 'Emitter Voltage (VE)',
        title: 'Emitter Voltage from Base Voltage and Silicon VBE',
        statement: `A silicon NPN common-emitter BJT amplifier operates in the active region with a measured DC base voltage \`VB = ${vb.toFixed(1)} V\`. Taking \`VBE = 0.7 V\`, calculate the DC emitter voltage \`VE\`.`,
        givenData: [
          { label: 'Base Voltage VB', value: `${vb.toFixed(1)} V` },
          { label: 'Base–Emitter Voltage VBE', value: '0.7 V (Silicon BJT)' },
        ],
        requiredQuantities: ['DC Emitter Voltage `VE` (in V)'],
        assumptions: [
          'Silicon NPN transistor biased in the active region (`VBE = 0.7 V`).',
        ],
        keyFormulas: ['VE = VB − VBE'],
        hint: 'In an active-region NPN transistor, the emitter sits one diode drop (`0.7 V`) below the base voltage.',
        circuit,
        primaryDiagram: 'simple-dc',
        primaryDiagramTitle: 'Base–Emitter Junction Voltage Relationship',
        steps: [
          {
            stepNumber: 1,
            heading: 'Identify Given Quantities',
            explanation: `Base voltage \`VB = ${vb.toFixed(1)} V\` and forward-biased silicon junction drop \`VBE = 0.7 V\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Apply Base–Emitter Potential Relation',
            formula: 'VBE = VB − VE   ⇒   VE = VB − VBE',
            explanation:
              'By definition of nodal voltage difference, `VBE` is the potential of the base relative to the emitter.',
          },
          {
            stepNumber: 3,
            heading: 'Substitute and Compute',
            formula: `VE = ${vb.toFixed(1)} V − 0.7 V = ${ve.toFixed(2)} V`,
            explanation: `The emitter node sits at \`${ve.toFixed(2)} V\` above ground, establishing the voltage across \`RE\`.`,
          },
        ],
        finalAnswers: [{ label: 'Emitter Voltage VE', value: fmtV(ve, 2) }],
        interpretation: `A positive emitter voltage \`VE = ${ve.toFixed(2)} V\` sets a stable DC emitter current through \`RE\` and provides negative DC feedback against thermal drift.`,
        answerChecks: [
          {
            id: 've',
            label: 'Emitter Voltage',
            symbol: 'VE',
            unit: 'V',
            expected: roundTo(ve, 2),
            relTol: 0.02,
            absTol: 0.03,
          },
        ],
        variantSeed: seed,
      };
    }

    case 2: {
      // 3. Base current calculation from IC and beta
      const icMa = pick([2.4, 3.0, 1.8, 4.5], seed);
      const beta = pick([120, 100, 150, 90], seed);
      const ibUa = (icMa * 1000) / beta;
      const circuit: CircuitConfig = {
        vcc: 12,
        beta,
        annotations: { ic: `IC = ${icMa.toFixed(1)} mA`, ib: 'IB = ?' },
      };
      return {
        id: 't15-l1-3',
        level: 1,
        numberInLevel: 3,
        conceptTag: 'Base Current (IB)',
        title: 'Base Current Calculation from Collector Current and Beta',
        statement: `An NPN BJT operating in the active region carries a DC collector current \`IC = ${icMa.toFixed(1)} mA\` and has a DC current gain \`β = ${beta}\`. Calculate the required DC base current \`IB\` in microamperes (\`µA\`).`,
        givenData: [
          { label: 'Collector Current IC', value: `${icMa.toFixed(1)} mA` },
          { label: 'DC Current Gain β', value: `${beta}` },
        ],
        requiredQuantities: ['DC Base Current `IB` (in µA)'],
        assumptions: [
          'Transistor operates in the forward-active region (`IC = β · IB`).',
          'Reverse leakage current `ICEO` is neglected.',
        ],
        keyFormulas: ['IB = IC / β'],
        hint: 'Divide collector current `IC` by `β`, and convert milliamperes to microamperes (`1 mA = 1000 µA`).',
        circuit,
        primaryDiagram: 'simple-dc',
        primaryDiagramTitle: 'Active-Region BJT Current Gain Relation',
        steps: [
          {
            stepNumber: 1,
            heading: 'Identify Given Quantities',
            explanation: `Collector current \`IC = ${icMa.toFixed(1)} mA = ${Math.round(icMa * 1000)} µA\` and DC current gain \`β = ${beta}\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Select the Active-Region Current Relation',
            formula: 'IC = β · IB   ⇒   IB = IC / β',
            explanation:
              'In the active region, collector current is controlled directly by base current through the common-emitter current gain `β`.',
          },
          {
            stepNumber: 3,
            heading: 'Substitute Values and Compute',
            formula: `IB = ${icMa.toFixed(1)} mA / ${beta} = ${(ibUa / 1000).toFixed(4)} mA = ${ibUa.toFixed(2)} µA`,
            explanation: `Only \`${ibUa.toFixed(2)} µA\` of base current is needed to control \`${icMa.toFixed(1)} mA\` at the collector.`,
          },
        ],
        finalAnswers: [{ label: 'Base Current IB', value: `${ibUa.toFixed(2)} µA` }],
        interpretation: `Because \`IB = ${ibUa.toFixed(2)} µA\` is two orders of magnitude smaller than \`IC\`, a modest voltage-divider bleed current can hold the base voltage nearly constant.`,
        answerChecks: [
          {
            id: 'ib',
            label: 'Base Current',
            symbol: 'IB',
            unit: 'µA',
            expected: roundTo(ibUa, 2),
            relTol: 0.025,
            absTol: 0.5,
          },
        ],
        variantSeed: seed,
      };
    }

    case 3: {
      // 4. Collector current calculation from IB and beta
      const ibUa = pick([18, 25, 15, 32], seed);
      const beta = pick([110, 120, 140, 85], seed);
      const icMa = (ibUa * beta) / 1000;
      const circuit: CircuitConfig = {
        vcc: 12,
        beta,
        annotations: { ib: `IB = ${ibUa} µA`, ic: 'IC = ?' },
      };
      return {
        id: 't15-l1-4',
        level: 1,
        numberInLevel: 4,
        conceptTag: 'Collector Current (IC)',
        title: 'Collector Current from Base Current and Current Gain',
        statement: `In a common-emitter BJT amplifier operating in the active region, the base current is \`IB = ${ibUa} µA\` and the transistor has \`β = ${beta}\`. Determine the DC collector current \`IC\` in milliamperes (\`mA\`).`,
        givenData: [
          { label: 'Base Current IB', value: `${ibUa} µA` },
          { label: 'DC Current Gain β', value: `${beta}` },
        ],
        requiredQuantities: ['DC Collector Current `IC` (in mA)'],
        assumptions: [
          'Transistor operates in the forward-active region (`IC = β · IB`).',
          'Leakage current is neglected.',
        ],
        keyFormulas: ['IC = β · IB'],
        hint: 'Multiply `β` by `IB` (in `µA`) and divide by `1000` to express `IC` in `mA`.',
        circuit,
        primaryDiagram: 'simple-dc',
        primaryDiagramTitle: 'Collector Current Controlled by Base Current',
        steps: [
          {
            stepNumber: 1,
            heading: 'Identify Given Quantities',
            explanation: `Base current \`IB = ${ibUa} µA = ${(ibUa * 1e-3).toFixed(3)} mA\` and \`β = ${beta}\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Apply Active-Region Current Gain Equation',
            formula: 'IC = β · IB',
            explanation:
              'A small base current controls a much larger collector current in the active region.',
          },
          {
            stepNumber: 3,
            heading: 'Substitute Values and Calculate',
            formula: `IC = ${beta} × ${ibUa} µA = ${(ibUa * beta).toFixed(0)} µA = ${icMa.toFixed(2)} mA`,
            explanation: `Converting microamperes to milliamperes yields \`IC = ${icMa.toFixed(2)} mA\`.`,
          },
        ],
        finalAnswers: [{ label: 'Collector Current IC', value: `${icMa.toFixed(2)} mA` }],
        interpretation: `A collector current of \`${icMa.toFixed(2)} mA\` is typical for a small-signal voltage-amplifying CE stage.`,
        answerChecks: [
          {
            id: 'ic',
            label: 'Collector Current',
            symbol: 'IC',
            unit: 'mA',
            expected: roundTo(icMa, 2),
            relTol: 0.025,
            absTol: 0.04,
          },
        ],
        variantSeed: seed,
      };
    }

    case 4: {
      // 5. Emitter current calculation from VE and RE
      const ve = pick([2.1, 1.8, 2.7, 1.5], seed);
      const re = pick([1000, 680, 1200, 560], seed);
      const ieMa = (ve / re) * 1000;
      const circuit: CircuitConfig = {
        vcc: 12,
        re,
        annotations: { ve: `VE = ${ve.toFixed(1)} V`, ie: 'IE = ?' },
      };
      return {
        id: 't15-l1-5',
        level: 1,
        numberInLevel: 5,
        conceptTag: 'Emitter Current (IE)',
        title: 'Emitter Current via Ohm’s Law Across RE',
        statement: `In a voltage-divider biased CE stage, the DC emitter voltage is \`VE = ${ve.toFixed(1)} V\` across an emitter resistor \`RE = ${fmtOhm(re)}\` connected to ground. Calculate the DC emitter current \`IE\` in milliamperes (\`mA\`).`,
        givenData: [
          { label: 'Emitter Voltage VE', value: `${ve.toFixed(1)} V` },
          { label: 'Emitter Resistor RE', value: fmtOhm(re) },
        ],
        requiredQuantities: ['DC Emitter Current `IE` (in mA)'],
        assumptions: [
          'The bottom end of `RE` is tied directly to DC ground (`0 V`).',
        ],
        keyFormulas: ['IE = VE / RE'],
        hint: 'Apply Ohm’s Law directly across the emitter resistor: `IE = VE / RE`.',
        circuit,
        primaryDiagram: 'simple-dc',
        primaryDiagramTitle: 'Emitter Branch Ohm’s Law Circuit',
        steps: [
          {
            stepNumber: 1,
            heading: 'Identify Given Quantities',
            explanation: `Emitter node voltage \`VE = ${ve.toFixed(1)} V\` and emitter resistance \`RE = ${fmtOhm(re)}\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Select Ohm’s Law for the Emitter Resistor',
            formula: 'IE = VE / RE',
            explanation:
              'Since `RE` connects the emitter terminal directly to ground, the entire voltage `VE` appears across `RE`.',
          },
          {
            stepNumber: 3,
            heading: 'Substitute Values and Compute',
            formula: `IE = ${ve.toFixed(1)} V / ${fmtOhm(re)} = ${ieMa.toFixed(2)} mA`,
            explanation: `Dividing volts by kilohms directly yields milliamperes: \`IE = ${ieMa.toFixed(2)} mA\`.`,
          },
        ],
        finalAnswers: [{ label: 'Emitter Current IE', value: `${ieMa.toFixed(2)} mA` }],
        interpretation: `Setting \`VE\` through the divider and dividing by \`RE\` directly fixes \`IE = ${ieMa.toFixed(2)} mA\` largely independent of \`β\`.`,
        answerChecks: [
          {
            id: 'ie',
            label: 'Emitter Current',
            symbol: 'IE',
            unit: 'mA',
            expected: roundTo(ieMa, 2),
            relTol: 0.025,
            absTol: 0.05,
          },
        ],
        variantSeed: seed,
      };
    }

    case 5: {
      // 6. Collector voltage calculation
      const vcc = pick([15, 12, 18, 20], seed);
      const icMa = pick([2.5, 2.0, 3.0, 2.2], seed);
      const rc = pick([2200, 2700, 2200, 3300], seed);
      const vrc = (icMa / 1000) * rc;
      const vc = vcc - vrc;
      const circuit: CircuitConfig = {
        vcc,
        rc,
        annotations: { ic: `IC = ${icMa.toFixed(1)} mA`, vc: 'VC = ?' },
      };
      return {
        id: 't15-l1-6',
        level: 1,
        numberInLevel: 6,
        conceptTag: 'Collector Voltage (VC)',
        title: 'Collector Voltage Calculation from Supply and RC Drop',
        statement: `A common-emitter BJT stage is supplied by \`VCC = ${vcc} V\` through a collector resistor \`RC = ${fmtOhm(rc)}\`. If the DC collector current is \`IC = ${icMa.toFixed(1)} mA\`, calculate the DC collector voltage \`VC\` with respect to ground.`,
        givenData: [
          { label: 'Supply Voltage VCC', value: `${vcc} V` },
          { label: 'Collector Resistor RC', value: fmtOhm(rc) },
          { label: 'Collector Current IC', value: `${icMa.toFixed(1)} mA` },
        ],
        requiredQuantities: ['DC Collector Voltage `VC` (in V)'],
        assumptions: [
          'Steady-state DC operation with no DC current drawn by an external AC-coupled load.',
        ],
        keyFormulas: ['VC = VCC − IC · RC'],
        hint: 'First find the voltage drop across `RC` (`VRC = IC · RC`), then subtract it from `VCC`.',
        circuit,
        primaryDiagram: 'simple-dc',
        primaryDiagramTitle: 'Collector Resistor Voltage Drop Circuit',
        steps: [
          {
            stepNumber: 1,
            heading: 'Identify Given Quantities',
            explanation: `Supply \`VCC = ${vcc} V\`, collector resistor \`RC = ${fmtOhm(rc)}\`, and collector current \`IC = ${icMa.toFixed(1)} mA\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Write the Collector Node KVL Equation',
            formula: 'VC = VCC − IC · RC',
            explanation:
              'Collector current flows downward from `+VCC` through `RC` into the collector, lowering `VC` below `VCC` by `IC · RC`.',
          },
          {
            stepNumber: 3,
            heading: 'Substitute Values and Compute',
            formula: `VC = ${vcc} V − (${icMa.toFixed(1)} mA × ${fmtOhm(rc)}) = ${vcc} V − ${vrc.toFixed(2)} V = ${vc.toFixed(2)} V`,
            explanation: `The drop across \`RC\` is \`${vrc.toFixed(2)} V\`, placing the collector node at \`VC = ${vc.toFixed(2)} V\`.`,
          },
        ],
        finalAnswers: [{ label: 'Collector Voltage VC', value: fmtV(vc, 2) }],
        interpretation: `A collector voltage of \`${vc.toFixed(2)} V\` leaves ample voltage headroom between \`VC\` and \`VCC = ${vcc} V\` for positive output signal excursions.`,
        answerChecks: [
          {
            id: 'vc',
            label: 'Collector Voltage',
            symbol: 'VC',
            unit: 'V',
            expected: roundTo(vc, 2),
            relTol: 0.025,
            absTol: 0.05,
          },
        ],
        variantSeed: seed,
      };
    }

    case 6: {
      // 7. Collector-emitter voltage from VC and VE
      const vc = pick([8.4, 9.6, 7.5, 11.2], seed);
      const ve = pick([1.9, 2.2, 1.6, 2.5], seed);
      const vce = vc - ve;
      const circuit: CircuitConfig = {
        vcc: 15,
        annotations: {
          vc: `VC = ${vc.toFixed(1)} V`,
          ve: `VE = ${ve.toFixed(1)} V`,
          vce: 'VCE = ?',
        },
      };
      return {
        id: 't15-l1-7',
        level: 1,
        numberInLevel: 7,
        conceptTag: 'Collector–Emitter Voltage (VCE)',
        title: 'Collector–Emitter Voltage from Collector and Emitter Potentials',
        statement: `DC nodal measurements on a common-emitter BJT amplifier show a collector voltage \`VC = ${vc.toFixed(1)} V\` and an emitter voltage \`VE = ${ve.toFixed(1)} V\`, both measured with respect to ground. Calculate the collector-emitter voltage \`VCE\`.`,
        givenData: [
          { label: 'Collector Voltage VC', value: `${vc.toFixed(1)} V` },
          { label: 'Emitter Voltage VE', value: `${ve.toFixed(1)} V` },
        ],
        requiredQuantities: ['Collector–Emitter Voltage `VCE` (in V)'],
        assumptions: ['Both nodal voltages are referenced to common circuit ground.'],
        keyFormulas: ['VCE = VC − VE'],
        hint: 'Subtract the emitter potential `VE` from the collector potential `VC`.',
        circuit,
        primaryDiagram: 'simple-dc',
        primaryDiagramTitle: 'Collector–Emitter Nodal Voltage Circuit',
        steps: [
          {
            stepNumber: 1,
            heading: 'Identify Given Quantities',
            explanation: `Collector potential \`VC = ${vc.toFixed(1)} V\` and emitter potential \`VE = ${ve.toFixed(1)} V\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Apply Nodal Potential Difference Formula',
            formula: 'VCE = VC − VE',
            explanation:
              'By definition, `VCE` is the DC voltage drop from the collector terminal to the emitter terminal.',
          },
          {
            stepNumber: 3,
            heading: 'Substitute and Calculate',
            formula: `VCE = ${vc.toFixed(1)} V − ${ve.toFixed(1)} V = ${vce.toFixed(2)} V`,
            explanation: `The voltage across the transistor from collector to emitter is \`VCE = ${vce.toFixed(2)} V\`.`,
          },
        ],
        finalAnswers: [{ label: 'Collector–Emitter Voltage VCE', value: fmtV(vce, 2) }],
        interpretation: `Since \`VCE = ${vce.toFixed(2)} V\` is much larger than \`VCE(sat) ≈ 0.2 V\`, the transistor is well inside the active region.`,
        answerChecks: [
          {
            id: 'vce',
            label: 'Collector–Emitter Voltage',
            symbol: 'VCE',
            unit: 'V',
            expected: roundTo(vce, 2),
            relTol: 0.02,
            absTol: 0.05,
          },
        ],
        variantSeed: seed,
      };
    }

    case 7: {
      // 8. Exact KCL relation: IE = IC + IB = (beta + 1) * IB
      const ibUa = pick([20, 15, 25, 30], seed);
      const beta = pick([100, 120, 80, 90], seed);
      const icMa = (beta * ibUa) / 1000;
      const ieMa = ((beta + 1) * ibUa) / 1000;
      const circuit: CircuitConfig = {
        vcc: 12,
        beta,
        annotations: { ib: `IB = ${ibUa} µA`, ic: 'IC = ?', ie: 'IE = ?' },
      };
      return {
        id: 't15-l1-8',
        level: 1,
        numberInLevel: 8,
        conceptTag: 'KCL Current Relation (IC, IE)',
        title: 'Relating Base, Collector, and Emitter Currents by KCL',
        statement: `An NPN transistor in a CE amplifier has \`β = ${beta}\` and base current \`IB = ${ibUa} µA\`. Calculate both the collector current \`IC\` and the exact emitter current \`IE\` in milliamperes (\`mA\`).`,
        givenData: [
          { label: 'Base Current IB', value: `${ibUa} µA` },
          { label: 'DC Current Gain β', value: `${beta}` },
        ],
        requiredQuantities: [
          'Collector Current `IC` (in mA)',
          'Exact Emitter Current `IE` (in mA)',
        ],
        assumptions: ['Forward-active region (`IC = β · IB` and `IE = IC + IB`).'],
        keyFormulas: ['IC = β · IB', 'IE = IC + IB = (β + 1) · IB'],
        hint: 'Compute `IC = β · IB` first, then add `IB` (converted to mA) to obtain the exact `IE`.',
        circuit,
        primaryDiagram: 'simple-dc',
        primaryDiagramTitle: 'BJT Terminal Currents (IB, IC, IE)',
        steps: [
          {
            stepNumber: 1,
            heading: 'Identify Given Quantities',
            explanation: `Base current \`IB = ${ibUa} µA = ${(ibUa / 1000).toFixed(3)} mA\` and \`β = ${beta}\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Calculate Collector Current IC',
            formula: `IC = β · IB = ${beta} × ${(ibUa / 1000).toFixed(3)} mA = ${icMa.toFixed(3)} mA`,
            explanation: `The collector carries \`${beta}\` times the base current.`,
          },
          {
            stepNumber: 3,
            heading: 'Apply KCL at the Transistor for Exact IE',
            formula: `IE = IC + IB = ${icMa.toFixed(3)} mA + ${(ibUa / 1000).toFixed(3)} mA = ${ieMa.toFixed(3)} mA`,
            explanation: `Both base and collector currents exit through the emitter terminal, so \`IE = ${ieMa.toFixed(3)} mA\` (slightly larger than \`IC\` by \`${ibUa} µA\`).`,
          },
        ],
        finalAnswers: [
          { label: 'Collector Current IC', value: `${icMa.toFixed(2)} mA` },
          { label: 'Emitter Current IE', value: `${ieMa.toFixed(2)} mA` },
        ],
        interpretation: `Notice that \`α = IC / IE = ${(beta / (beta + 1)).toFixed(4)}\` is very close to \`1\`, which explains why \`IC ≈ IE\` is often a useful first approximation for high-\`β\` transistors.`,
        answerChecks: [
          {
            id: 'ic',
            label: 'Collector Current',
            symbol: 'IC',
            unit: 'mA',
            expected: roundTo(icMa, 3),
            relTol: 0.02,
            absTol: 0.03,
          },
          {
            id: 'ie',
            label: 'Emitter Current',
            symbol: 'IE',
            unit: 'mA',
            expected: roundTo(ieMa, 3),
            relTol: 0.02,
            absTol: 0.03,
          },
        ],
        variantSeed: seed,
      };
    }

    case 8: {
      // 9. Collector-Emitter KVL loop direct calculation
      const vcc = pick([12, 15, 18, 10], seed);
      const rc = pick([2200, 2700, 3300, 1800], seed);
      const re = pick([1000, 1000, 1200, 680], seed);
      const icMa = pick([1.8, 2.0, 2.0, 2.0], seed);
      const ieMa = pick([1.82, 2.02, 2.02, 2.02], seed);
      const vce = vcc - (icMa / 1000) * rc - (ieMa / 1000) * re;
      const circuit: CircuitConfig = {
        vcc,
        rc,
        re,
        annotations: {
          ic: `IC = ${icMa.toFixed(2)} mA`,
          ie: `IE = ${ieMa.toFixed(2)} mA`,
          vce: 'VCE = ?',
        },
      };
      return {
        id: 't15-l1-9',
        level: 1,
        numberInLevel: 9,
        conceptTag: 'Collector–Emitter KVL Loop',
        title: 'Collector–Emitter Voltage Using Output Loop KVL',
        statement: `In a common-emitter amplifier with \`VCC = ${vcc} V\`, \`RC = ${fmtOhm(rc)}\`, and \`RE = ${fmtOhm(re)}\`, the currents are \`IC = ${icMa.toFixed(2)} mA\` and \`IE = ${ieMa.toFixed(2)} mA\`. Use KVL around the collector-emitter loop to determine \`VCE\`.`,
        givenData: [
          { label: 'Supply Voltage VCC', value: `${vcc} V` },
          { label: 'Collector Resistor RC', value: fmtOhm(rc) },
          { label: 'Emitter Resistor RE', value: fmtOhm(re) },
          { label: 'Collector Current IC', value: `${icMa.toFixed(2)} mA` },
          { label: 'Emitter Current IE', value: `${ieMa.toFixed(2)} mA` },
        ],
        requiredQuantities: ['Collector–Emitter Voltage `VCE` (in V)'],
        assumptions: ['DC steady-state operation; capacitors open-circuited.'],
        keyFormulas: ['VCC − IC · RC − VCE − IE · RE = 0', 'VCE = VCC − IC · RC − IE · RE'],
        hint: 'Subtract both resistor voltage drops (`IC · RC` and `IE · RE`) from the supply voltage `VCC`.',
        circuit,
        primaryDiagram: 'simple-dc',
        primaryDiagramTitle: 'Collector–Emitter Output KVL Loop',
        steps: [
          {
            stepNumber: 1,
            heading: 'Identify Given Quantities',
            explanation: `Supply \`VCC = ${vcc} V\`, \`RC = ${fmtOhm(rc)}\`, \`RE = ${fmtOhm(re)}\`, \`IC = ${icMa.toFixed(2)} mA\`, and \`IE = ${ieMa.toFixed(2)} mA\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Write Collector–Emitter KVL Equation',
            formula: 'VCE = VCC − IC · RC − IE · RE',
            explanation:
              'Summing voltages from `+VCC` through `RC`, `VCE`, and `RE` to ground gives the output loop equation.',
          },
          {
            stepNumber: 3,
            heading: 'Compute Resistor Drops and Solve for VCE',
            formula: `VCE = ${vcc} − (${icMa.toFixed(2)} mA × ${fmtOhm(rc)}) − (${ieMa.toFixed(2)} mA × ${fmtOhm(re)}) = ${vcc} − ${((icMa / 1000) * rc).toFixed(2)} − ${((ieMa / 1000) * re).toFixed(2)} = ${vce.toFixed(2)} V`,
            explanation: `The collector resistor drops \`${((icMa / 1000) * rc).toFixed(2)} V\` and the emitter resistor drops \`${((ieMa / 1000) * re).toFixed(2)} V\`, leaving \`VCE = ${vce.toFixed(2)} V\`.`,
          },
        ],
        finalAnswers: [{ label: 'Collector–Emitter Voltage VCE', value: fmtV(vce, 2) }],
        interpretation: `\`VCE = ${vce.toFixed(2)} V\` sits comfortably near the middle of the \`${vcc} V\` supply rail, confirming active-region operation.`,
        answerChecks: [
          {
            id: 'vce',
            label: 'Collector–Emitter Voltage',
            symbol: 'VCE',
            unit: 'V',
            expected: roundTo(vce, 2),
            relTol: 0.025,
            absTol: 0.05,
          },
        ],
        variantSeed: seed,
      };
    }

    default: {
      // 10. Direct 3-step sequence from VB -> VE -> IE -> VC (using IC ≈ IE)
      const vcc = pick([12, 15, 16, 12], seed);
      const vb = pick([2.5, 2.7, 3.0, 2.2], seed);
      const re = pick([1000, 1000, 1200, 820], seed);
      const rc = pick([2200, 2700, 2700, 2200], seed);
      const ve = vb - 0.7;
      const ieMa = (ve / re) * 1000;
      const vc = vcc - (ieMa / 1000) * rc;
      const circuit: CircuitConfig = {
        vcc,
        rc,
        re,
        annotations: {
          vb: `VB = ${vb.toFixed(1)} V`,
          ve: 'VE = ?',
          ie: 'IE = ?',
          vc: 'VC = ?',
        },
      };
      return {
        id: 't15-l1-10',
        level: 1,
        numberInLevel: 10,
        conceptTag: 'Combined Basic DC Sequence',
        title: 'Finding VE, IE, and VC from Known Base Voltage',
        statement: `A voltage-divider biased silicon NPN CE stage has \`VCC = ${vcc} V\`, \`RC = ${fmtOhm(rc)}\`, \`RE = ${fmtOhm(re)}\`, and a known base voltage \`VB = ${vb.toFixed(1)} V\`. Taking \`VBE = 0.7 V\` and \`IC ≈ IE\`, calculate \`VE\`, \`IE\`, and \`VC\`.`,
        givenData: [
          { label: 'Supply Voltage VCC', value: `${vcc} V` },
          { label: 'Base Voltage VB', value: `${vb.toFixed(1)} V` },
          { label: 'Collector Resistor RC', value: fmtOhm(rc) },
          { label: 'Emitter Resistor RE', value: fmtOhm(re) },
        ],
        requiredQuantities: [
          'Emitter Voltage `VE` (in V)',
          'Emitter Current `IE` (in mA)',
          'Collector Voltage `VC` (in V)',
        ],
        assumptions: [
          'Silicon BJT in active region (`VBE = 0.7 V`).',
          'High `β` approximation (`IC ≈ IE`).',
        ],
        keyFormulas: ['VE = VB − VBE', 'IE = VE / RE', 'VC = VCC − IC · RC (with IC ≈ IE)'],
        hint: 'Work step by step: find `VE` from `VB`, find `IE` across `RE`, then use `IC ≈ IE` to find `VC`.',
        circuit,
        primaryDiagram: 'simple-dc',
        primaryDiagramTitle: 'Basic Sequential DC Node Analysis Circuit',
        steps: [
          {
            stepNumber: 1,
            heading: 'Calculate Emitter Voltage VE',
            formula: `VE = VB − VBE = ${vb.toFixed(1)} V − 0.7 V = ${ve.toFixed(2)} V`,
            explanation: `The base-emitter diode drop places the emitter at \`${ve.toFixed(2)} V\`.`,
          },
          {
            stepNumber: 2,
            heading: 'Calculate Emitter Current IE',
            formula: `IE = VE / RE = ${ve.toFixed(2)} V / ${fmtOhm(re)} = ${ieMa.toFixed(2)} mA`,
            explanation: `Ohm’s Law across \`RE\` directly sets \`IE = ${ieMa.toFixed(2)} mA\`.`,
          },
          {
            stepNumber: 3,
            heading: 'Calculate Collector Voltage VC (using IC ≈ IE)',
            formula: `VC = VCC − IC · RC ≈ ${vcc} V − (${ieMa.toFixed(2)} mA × ${fmtOhm(rc)}) = ${vc.toFixed(2)} V`,
            explanation: `With \`IC ≈ ${ieMa.toFixed(2)} mA\`, the drop across \`RC\` is \`${((ieMa / 1000) * rc).toFixed(2)} V\`, giving \`VC = ${vc.toFixed(2)} V\`.`,
          },
        ],
        finalAnswers: [
          { label: 'Emitter Voltage VE', value: fmtV(ve, 2) },
          { label: 'Emitter Current IE', value: `${ieMa.toFixed(2)} mA` },
          { label: 'Collector Voltage VC', value: fmtV(vc, 2) },
        ],
        interpretation: `Notice that \`VC = ${vc.toFixed(2)} V > VB = ${vb.toFixed(1)} V\`, confirming the collector-base junction is reverse-biased and the transistor is in the active region.`,
        answerChecks: [
          {
            id: 've',
            label: 'Emitter Voltage',
            symbol: 'VE',
            unit: 'V',
            expected: roundTo(ve, 2),
            relTol: 0.02,
            absTol: 0.04,
          },
          {
            id: 'ie',
            label: 'Emitter Current',
            symbol: 'IE',
            unit: 'mA',
            expected: roundTo(ieMa, 2),
            relTol: 0.025,
            absTol: 0.05,
          },
          {
            id: 'vc',
            label: 'Collector Voltage',
            symbol: 'VC',
            unit: 'V',
            expected: roundTo(vc, 2),
            relTol: 0.025,
            absTol: 0.06,
          },
        ],
        variantSeed: seed,
      };
    }
  }
}

// ============================================================================
// LEVEL 2 – INTERMEDIATE (10 COMPLETE DC BIAS, Q-POINT & LOAD-LINE PROBLEMS)
// Follows the exact 10-step mandatory solution structure!
// ============================================================================

interface Level2Spec {
  id: string;
  num: number;
  conceptTag: string;
  title: string;
  vcc: number;
  r1: number;
  r2: number;
  rc: number;
  re: number;
  beta: number;
  vbe?: number;
  beta2?: number; // for beta-variation problems
  vbe2?: number; // for thermal VBE shift problem
  extraQuestion?: string;
  interpretationNote?: string;
}

function buildStandardLevel2(spec: Level2Spec, seed: number): Topic15Problem {
  const vbe = spec.vbe ?? 0.7;
  const dc = solveDcExact({
    vcc: spec.vcc,
    r1: spec.r1,
    r2: spec.r2,
    rc: spec.rc,
    re: spec.re,
    beta: spec.beta,
    vbe,
  });

  const dc2 =
    spec.beta2 !== undefined
      ? solveDcExact({
          vcc: spec.vcc,
          r1: spec.r1,
          r2: spec.r2,
          rc: spec.rc,
          re: spec.re,
          beta: spec.beta2,
          vbe,
        })
      : spec.vbe2 !== undefined
      ? solveDcExact({
          vcc: spec.vcc,
          r1: spec.r1,
          r2: spec.r2,
          rc: spec.rc,
          re: spec.re,
          beta: spec.beta,
          vbe: spec.vbe2,
        })
      : undefined;

  const circuit: CircuitConfig = {
    vcc: spec.vcc,
    r1: spec.r1,
    r2: spec.r2,
    rc: spec.rc,
    re: spec.re,
    rl: 10000,
    c1Label: '10 µF',
    c2Label: '10 µF',
    ceLabel: '100 µF',
    hasCapacitors: true,
    hasCeBypass: true,
    beta: spec.beta,
    vbe,
  };

  const icMa = dc.ic * 1e3;
  const ieMa = dc.ie * 1e3;
  const ibUa = dc.ib * 1e6;
  const icSatMa = dc.icSat * 1e3;

  const loadLineData: LoadLinePlotData = {
    vcc: spec.vcc,
    icSatMa,
    qPoint: {
      vce: dc.vce,
      icMa,
      label: spec.beta2 ? `Q1 (β=${spec.beta})` : spec.vbe2 ? `Q1 (${vbe.toFixed(2)}V)` : 'Q-Point',
    },
    secondaryQPoint: dc2
      ? {
          vce: dc2.vce,
          icMa: dc2.ic * 1e3,
          label: spec.beta2 ? `Q2 (β=${spec.beta2})` : `Q2 (${spec.vbe2!.toFixed(2)}V)`,
        }
      : undefined,
    regionText:
      dc.region === 'Active'
        ? 'Forward-Active'
        : dc.region === 'Saturation'
        ? 'Saturation (VCE = 0.20 V)'
        : 'Cutoff',
    title: `DC Load Line (IC vs VCE): Cutoff (${spec.vcc} V, 0 mA) to Saturation (0 V, ${icSatMa.toFixed(2)} mA)`,
  };

  const givenData = [
    { label: 'Supply Voltage VCC', value: `${spec.vcc} V` },
    { label: 'Divider Resistors R1, R2', value: `${fmtOhm(spec.r1)}, ${fmtOhm(spec.r2)}` },
    { label: 'Collector & Emitter RC, RE', value: `${fmtOhm(spec.rc)}, ${fmtOhm(spec.re)}` },
    {
      label: 'Transistor β & VBE',
      value: spec.beta2
        ? `β1 = ${spec.beta}, β2 = ${spec.beta2}; VBE = ${vbe.toFixed(2)} V`
        : spec.vbe2
        ? `β = ${spec.beta}; VBE1 = ${vbe.toFixed(2)} V → VBE2 = ${spec.vbe2.toFixed(2)} V`
        : `β = ${spec.beta}; VBE = ${vbe.toFixed(2)} V`,
    },
  ];

  const requiredQuantities = [
    'Thévenin equivalent `VTh` and `RTh`',
    'Exact base current `IBQ` (with base-current loading)',
    'Quiescent collector current `ICQ` and emitter current `IEQ`',
    'Quiescent collector–emitter voltage `VCEQ` and DC operating point `Q = (VCEQ, ICQ)`',
    'DC load-line intercepts `(VCC, 0)` and `(0, IC(sat))` on the `IC` vs. `VCE` graph and operating region',
  ];
  if (spec.beta2) {
    requiredQuantities.push(
      `Shifted Q-point at \`β2 = ${spec.beta2}\` and percentage change \`%ΔICQ\``
    );
  } else if (spec.vbe2) {
    requiredQuantities.push(
      `Shifted Q-point at \`VBE2 = ${spec.vbe2.toFixed(2)} V\` and percentage change \`%ΔICQ\``
    );
  }

  const pctShift =
    dc2 && dc.ic > 0 ? ((dc2.ic - dc.ic) / dc.ic) * 100 : undefined;

  const rDcExactOhm = spec.rc + spec.re * ((spec.beta + 1) / spec.beta);

  const steps: SolutionStep[] = [
    {
      stepNumber: 1,
      heading: '1. Given Data',
      explanation: `\`VCC = ${spec.vcc} V\`, \`R1 = ${fmtOhm(spec.r1)}\`, \`R2 = ${fmtOhm(spec.r2)}\`, \`RC = ${fmtOhm(spec.rc)}\`, \`RE = ${fmtOhm(spec.re)}\`, \`β = ${spec.beta}\`, \`VBE = ${vbe.toFixed(2)} V\`, \`VCE(sat) = 0.2 V\`. Coupling/bypass capacitors \`C1, C2, CE\` act as open circuits at DC.`,
    },
    {
      stepNumber: 2,
      heading: '2. Required Quantities',
      explanation: `Compute \`VTh\`, \`RTh\`, \`IBQ\`, quiescent collector current \`ICQ\`, \`IEQ\`, quiescent collector–emitter voltage \`VCEQ\`, the DC operating point \`Q = (VCEQ, ICQ)\`, DC load-line endpoints, and confirm the operating region.${spec.beta2 ? ` Then recompute at \`β2 = ${spec.beta2}\` to quantify Q-point drift.` : ''}${spec.vbe2 ? ` Then recompute at \`VBE2 = ${spec.vbe2.toFixed(2)} V\` to quantify thermal drift.` : ''}`,
    },
    {
      stepNumber: 3,
      heading: '3. Original Circuit & DC Equivalent Circuit',
      explanation:
        'At DC (`f = 0 Hz`), every capacitor has infinite reactance (`XC → ∞`) and becomes an open circuit. This disconnects the AC signal source, external load `RL`, and emitter bypass path `CE` so DC current passes through the full `RE`.',
      diagram: 'dc-equivalent',
      diagramCaption: `DC equivalent circuit showing R1 = ${fmtOhm(spec.r1)}, R2 = ${fmtOhm(spec.r2)}, RC = ${fmtOhm(spec.rc)}, RE = ${fmtOhm(spec.re)}.`,
    },
    {
      stepNumber: 4,
      heading: '4. Thévenin Equivalent Calculations',
      formula: `VTh = VCC · [ R2 / (R1 + R2) ] = ${spec.vcc} × [ ${fmtOhm(spec.r2)} / (${fmtOhm(spec.r1)} + ${fmtOhm(spec.r2)}) ] = ${dc.vTh.toFixed(2)} V   |   RTh = R1 ∥ R2 = ${fmtOhm(dc.rTh)}`,
      explanation: `Replacing the voltage divider looking left from the base terminal produces a single source \`VTh = ${dc.vTh.toFixed(2)} V\` in series with \`RTh = ${fmtOhm(dc.rTh)}\`. Stiffness ratio \`(β+1)·RE / RTh = ${dc.stiffnessRatio.toFixed(1)}\`.`,
      diagram: 'thevenin-equivalent',
      diagramCaption: `Thévenin equivalent base-emitter bias loop (VTh = ${dc.vTh.toFixed(2)} V, RTh = ${fmtOhm(dc.rTh)}).`,
    },
    {
      stepNumber: 5,
      heading: '5. Base Current Calculation (Including Base-Current Loading)',
      formula:
        dc.region === 'Saturation'
          ? `Active trial: IB(trial) = (${dc.vTh.toFixed(2)} − ${vbe.toFixed(2)}) / (${fmtOhm(dc.rTh)} + ${spec.beta + 1} × ${fmtOhm(spec.re)}) = ${(((dc.vTh - vbe) / (dc.rTh + (spec.beta + 1) * spec.re)) * 1e6).toFixed(2)} µA  →  Saturation exact IB = ${ibUa.toFixed(2)} µA`
          : `IBQ = (VTh − VBE) / [ RTh + (β + 1)·RE ] = (${dc.vTh.toFixed(2)} − ${vbe.toFixed(2)}) / [ ${fmtOhm(dc.rTh)} + (${spec.beta + 1})·${fmtOhm(spec.re)} ] = ${ibUa.toFixed(2)} µA`,
      explanation:
        dc.region === 'Saturation'
          ? `The active-region trial base current yields a collector drop exceeding \`VCC\`, proving the transistor enters saturation. Solving the exact saturation KVL loop with \`VCE(sat) = 0.2 V\` yields \`IB = ${ibUa.toFixed(2)} µA\`.`
          : `Applying KVL around the Thévenin base-emitter loop includes the exact base-current drop \`IB · RTh = ${(dc.ib * dc.rTh).toFixed(2)} V\`, giving \`IBQ = ${ibUa.toFixed(2)} µA\`.`,
    },
    {
      stepNumber: 6,
      heading: '6. Collector and Emitter Current Calculations',
      formula:
        dc.region === 'Saturation'
          ? `IC(sat, op) = ${icMa.toFixed(2)} mA   |   IE(sat) = IC + IB = ${ieMa.toFixed(2)} mA   (forced β_forced = IC/IB = ${(dc.ic / dc.ib).toFixed(1)} < β = ${spec.beta})`
          : `ICQ = β · IBQ = ${spec.beta} × ${ibUa.toFixed(2)} µA = ${icMa.toFixed(2)} mA   |   IEQ = (β + 1) · IBQ = ${ieMa.toFixed(2)} mA`,
      explanation:
        dc.region === 'Saturation'
          ? `Because the BJT is saturated, \`IC\` is limited by the external supply and resistors rather than \`β · IB\`, so \`IC = ${icMa.toFixed(2)} mA\` and \`IE = ${ieMa.toFixed(2)} mA\`.`
          : `Using exact active-region gain gives \`ICQ = ${icMa.toFixed(2)} mA\` and \`IEQ = ICQ + IBQ = ${ieMa.toFixed(2)} mA\`. Node voltages: \`VE = ${dc.ve.toFixed(2)} V\`, \`VB = ${dc.vb.toFixed(2)} V\`, \`VC = ${dc.vc.toFixed(2)} V\`.`,
    },
    {
      stepNumber: 7,
      heading: '7. Collector–Emitter Voltage Calculation',
      formula:
        dc.region === 'Saturation'
          ? `Active trial VCE = ${spec.vcc} − ${((((dc.vTh - vbe) / (dc.rTh + (spec.beta + 1) * spec.re)) * spec.beta * spec.rc) + (((dc.vTh - vbe) / (dc.rTh + (spec.beta + 1) * spec.re)) * (spec.beta + 1) * spec.re)).toFixed(2)} < 0.2 V  ⇒  Clamped at VCEQ = VCE(sat) = 0.20 V`
          : `VCEQ = VCC − ICQ·RC − IEQ·RE = ${spec.vcc} − (${icMa.toFixed(2)} mA × ${fmtOhm(spec.rc)}) − (${ieMa.toFixed(2)} mA × ${fmtOhm(spec.re)}) = ${dc.vce.toFixed(2)} V`,
      explanation:
        dc.region === 'Saturation'
          ? `Because the required collector-emitter drop cannot go below \`VCE(sat) ≈ 0.20 V\`, the collector-base junction becomes forward biased and \`VCE\` clamps at \`0.20 V\`.`
          : `Applying exact KVL to the collector-emitter loop gives \`VCEQ = ${dc.vce.toFixed(2)} V\` (consistent with \`VC − VE = ${dc.vc.toFixed(2)} − ${dc.ve.toFixed(2)} = ${dc.vce.toFixed(2)} V\`).`,
    },
    {
      stepNumber: 8,
      heading: '8. Q-Point Identification',
      formula: dc2
        ? `Q1 = (VCEQ1, ICQ1) = (${dc.vce.toFixed(2)} V, ${icMa.toFixed(2)} mA)   →   Q2 = (VCEQ2, ICQ2) = (${dc2.vce.toFixed(2)} V, ${(dc2.ic * 1e3).toFixed(2)} mA)   |   ΔICQ = ${pctShift! >= 0 ? '+' : ''}${pctShift!.toFixed(1)}%`
        : `Q = (VCEQ, ICQ) = (${dc.vce.toFixed(2)} V, ${icMa.toFixed(2)} mA)   |   Operating Region: ${dc.region}`,
      explanation: dc2
        ? `Here \`VCEQ\` is the quiescent collector–emitter voltage and \`ICQ\` is the quiescent collector current. At the second operating condition, \`IB2 = ${(dc2.ib * 1e6).toFixed(2)} µA\`, \`VCEQ2 = ${dc2.vce.toFixed(2)} V\`, and \`ICQ2 = ${(dc2.ic * 1e3).toFixed(2)} mA\`, giving \`Q2 = (${dc2.vce.toFixed(2)} V, ${(dc2.ic * 1e3).toFixed(2)} mA)\`—a collector-current shift of \`${pctShift! >= 0 ? '+' : ''}${pctShift!.toFixed(1)}%\`.`
        : `The DC operating point is \`Q = (VCEQ, ICQ) = (${dc.vce.toFixed(2)} V, ${icMa.toFixed(2)} mA)\` in the **${dc.region}** region, where \`VCEQ = ${dc.vce.toFixed(2)} V\` is the quiescent collector–emitter voltage and \`ICQ = ${icMa.toFixed(2)} mA\` is the quiescent collector current.`,
    },
    {
      stepNumber: 9,
      heading: '9. DC Load-Line Construction & Graph',
      formula: `Cutoff: (VCE = VCC = ${spec.vcc.toFixed(1)} V, IC = 0 mA)   |   Saturation Intercept: IC(sat) = VCC / (RC + RE/α) = ${spec.vcc} / ${fmtOhm(rDcExactOhm)} = ${icSatMa.toFixed(2)} mA`,
      explanation: `On the DC load-line graph (\`VCE\` on the horizontal X-axis and \`IC\` on the vertical Y-axis), the exact collector-emitter loop equation \`VCE = VCC − IC·(RC + RE/α)\` (with \`α = ${spec.beta}/${spec.beta + 1} = ${(spec.beta / (spec.beta + 1)).toFixed(4)}\`) connects \`(0 V, ${icSatMa.toFixed(2)} mA)\` and \`(${spec.vcc.toFixed(1)} V, 0 mA)\`. The operating point \`Q = (VCEQ, ICQ) = (${dc.vce.toFixed(2)} V, ${icMa.toFixed(2)} mA)\` plots directly in \`(X, Y)\` order on this line.`,
      loadLine: loadLineData,
    },
    {
      stepNumber: 10,
      heading: '10. Interpretation of the Operating Point',
      explanation:
        spec.interpretationNote ??
        (dc.region === 'Saturation'
          ? `The transistor is driven into **Saturation** (\`VCEQ = 0.20 V\`). It cannot amplify AC signals linearly because negative output half-cycles immediately clip; \`R2\` or \`RC\` must be reduced to restore active-region biasing.`
          : `Because \`VCEQ = ${dc.vce.toFixed(2)} V\` is \`${((dc.vce / spec.vcc) * 100).toFixed(0)}%\` of \`VCC = ${spec.vcc} V\` and \`VC = ${dc.vc.toFixed(2)} V > VB = ${dc.vb.toFixed(2)} V\`, the BJT is firmly in the **Forward-Active** region with \`PD = VCEQ·ICQ = ${(dc.vce * icMa).toFixed(1)} mW\`.`),
    },
  ];

  const finalAnswers = [
    { label: 'Thévenin VTh / RTh', value: `${dc.vTh.toFixed(2)} V / ${fmtOhm(dc.rTh)}` },
    { label: 'Quiescent Base Current IBQ', value: fmtUa(dc.ib, 2) },
    { label: 'Quiescent Collector Current ICQ', value: fmtMa(dc.ic, 2) },
    { label: 'Quiescent Collector–Emitter VCEQ', value: fmtV(dc.vce, 2) },
    { label: 'DC Operating Point Q = (VCEQ, ICQ)', value: `Q = (${fmtV(dc.vce, 2)}, ${fmtMa(dc.ic, 2)})` },
    { label: 'Operating Region', value: dc.region },
  ];
  if (dc2 && pctShift !== undefined) {
    finalAnswers.push({
      label: spec.beta2 ? `ICQ at β2 = ${spec.beta2}` : `ICQ at VBE2 = ${spec.vbe2!.toFixed(2)} V`,
      value: `${(dc2.ic * 1e3).toFixed(2)} mA (${pctShift >= 0 ? '+' : ''}${pctShift.toFixed(1)}%)`,
    });
  }

  const answerChecks = [
    {
      id: 'vth',
      label: 'Thévenin Voltage',
      symbol: 'VTh',
      unit: 'V',
      expected: roundTo(dc.vTh, 2),
      relTol: 0.025,
      absTol: 0.05,
    },
    {
      id: 'icq',
      label: 'Collector Current',
      symbol: 'ICQ',
      unit: 'mA',
      expected: roundTo(icMa, 2),
      relTol: 0.03,
      absTol: 0.06,
    },
    {
      id: 'vceq',
      label: 'Collector–Emitter Voltage',
      symbol: 'VCEQ',
      unit: 'V',
      expected: roundTo(dc.vce, 2),
      relTol: 0.03,
      absTol: 0.08,
    },
  ];
  if (dc2 && pctShift !== undefined) {
    answerChecks.push({
      id: 'ic2',
      label: spec.beta2 ? `Collector Current (β=${spec.beta2})` : 'Shifted Collector Current',
      symbol: 'ICQ2',
      unit: 'mA',
      expected: roundTo(dc2.ic * 1e3, 2),
      relTol: 0.03,
      absTol: 0.06,
    });
  }

  return {
    id: spec.id,
    level: 2,
    numberInLevel: spec.num,
    conceptTag: spec.conceptTag,
    title: spec.title,
    statement: `A voltage-divider biased single-stage RC-coupled CE BJT amplifier has \`VCC = ${spec.vcc} V\`, \`R1 = ${fmtOhm(spec.r1)}\`, \`R2 = ${fmtOhm(spec.r2)}\`, \`RC = ${fmtOhm(spec.rc)}\`, \`RE = ${fmtOhm(spec.re)}\`, and a silicon NPN transistor with \`β = ${spec.beta}\` (\`VBE = ${vbe.toFixed(2)} V\`). ${spec.extraQuestion ?? 'Perform a complete Thévenin DC bias analysis to determine the exact DC operating point `Q = (VCEQ, ICQ)`, construct the DC load line, and identify the transistor operating region.'}`,
    givenData,
    requiredQuantities,
    assumptions: [
      `Silicon NPN transistor: \`VBE = ${vbe.toFixed(2)} V\`, \`VCE(sat) = 0.2 V\`.`,
      'DC steady-state analysis: coupling capacitors (`C1, C2`) and bypass capacitor (`CE`) behave as ideal open circuits.',
      'Exact Thévenin base-emitter KVL including base-current loading (`RTh = R1 ∥ R2`).',
      'Consistent load-line model using `VCE = VCC − IC·(RC + RE/α)`.',
    ],
    keyFormulas: [
      'VTh = VCC · R2 / (R1 + R2)   |   RTh = R1 ∥ R2',
      'IBQ = (VTh − VBE) / [ RTh + (β + 1)·RE ]',
      'ICQ = β · IBQ   |   IEQ = (β + 1) · IBQ',
      'VCEQ = VCC − ICQ·RC − IEQ·RE',
      'DC Load Line: VCE(cutoff) = VCC,   IC(sat) = VCC / (RC + RE/α)',
    ],
    hint: `First open-circuit all capacitors, compute \`VTh\` and \`RTh\`, then solve \`IBQ = (VTh − VBE) / [RTh + (β+1)RE]\`. Always verify \`VCEQ > 0.2 V\` to confirm active-region operation.`,
    circuit,
    primaryDiagram: 'full-rc-coupled',
    primaryDiagramTitle: 'Original RC-Coupled CE BJT Amplifier Circuit',
    secondaryDiagrams: [
      { kind: 'dc-equivalent', title: 'DC Equivalent Circuit (Capacitors Open)' },
      { kind: 'thevenin-equivalent', title: 'Thévenin Equivalent Bias Circuit' },
    ],
    loadLineData,
    steps,
    finalAnswers,
    interpretation: steps[9].explanation,
    answerChecks,
    variantSeed: seed,
  };
}

export function buildLevel2Problem(index: number, seed = 0): Topic15Problem {
  const specs: Level2Spec[] = [
    {
      id: 't15-l2-1',
      num: 1,
      conceptTag: 'Complete Q-Point & Load Line',
      title: 'Complete Thévenin DC Bias and Q-Point Analysis (12 V Stage)',
      vcc: pick([12, 14, 12, 16], seed),
      r1: pick([33000, 39000, 36000, 47000], seed),
      r2: pick([10000, 10000, 10000, 12000], seed),
      rc: pick([2200, 2700, 2400, 3300], seed),
      re: pick([1000, 1000, 1000, 1200], seed),
      beta: pick([100, 110, 120, 100], seed),
    },
    {
      id: 't15-l2-2',
      num: 2,
      conceptTag: 'Stiff Voltage-Divider Bias',
      title: 'Stiff Divider Q-Point Analysis on a 15 V Supply',
      vcc: pick([15, 18, 15, 20], seed),
      r1: pick([39000, 47000, 33000, 56000], seed),
      r2: pick([10000, 12000, 8200, 12000], seed),
      rc: pick([2700, 3300, 2700, 3900], seed),
      re: pick([1000, 1200, 1000, 1200], seed),
      beta: pick([120, 100, 150, 120], seed),
    },
    {
      id: 't15-l2-3',
      num: 3,
      conceptTag: 'Base-Current Loading Effect',
      title: 'Exact DC Analysis of a High-Resistance (Non-Stiff) Divider',
      vcc: pick([12, 15, 12, 15], seed),
      r1: pick([150000, 180000, 120000, 150000], seed),
      r2: pick([47000, 56000, 39000, 47000], seed),
      rc: pick([2200, 2700, 2200, 3300], seed),
      re: pick([1000, 1000, 820, 1000], seed),
      beta: pick([80, 75, 90, 60], seed),
      extraQuestion:
        'Because `R1` and `R2` are large, base-current loading significantly pulls down `VB` below `VTh`. Use exact Thévenin analysis (not the unloaded approximation) to find the true Q-point and load line.',
      interpretationNote:
        'In a high-resistance divider where `RTh` is comparable to `(β+1)·RE`, neglecting `IB` overestimates `VB` and `ICQ` substantially. Exact Thévenin analysis captures the base-loading voltage drop `IBQ · RTh`.',
    },
    {
      id: 't15-l2-4',
      num: 4,
      conceptTag: 'Saturation Region Identification',
      title: 'Identifying Transistor Saturation via DC Load-Line Verification',
      vcc: pick([12, 10, 12, 15], seed),
      r1: pick([15000, 12000, 18000, 18000], seed),
      r2: pick([10000, 8200, 12000, 12000], seed),
      rc: pick([3300, 2700, 3900, 3900], seed),
      re: pick([1000, 820, 1000, 1000], seed),
      beta: pick([100, 120, 100, 120], seed),
      extraQuestion:
        'Test whether the active-region assumption holds, determine the true operating region, and plot the resulting Q-point on the DC load line.',
    },
    {
      id: 't15-l2-5',
      num: 5,
      conceptTag: 'Near-Cutoff Bias Check',
      title: 'Operating Point Near Cutoff and Asymmetric Headroom Analysis',
      vcc: pick([15, 12, 18, 15], seed),
      r1: pick([100000, 82000, 120000, 100000], seed),
      r2: pick([10000, 10000, 10000, 9100], seed),
      rc: pick([2200, 2200, 2700, 2700], seed),
      re: pick([1000, 1000, 1200, 1000], seed),
      beta: pick([100, 100, 120, 90], seed),
      extraQuestion:
        'Determine the exact Q-point and assess whether the stage is well centered or biased too close to cutoff.',
      interpretationNote:
        'Although the BJT is technically in the active region, `ICQ` is very small and `VCEQ` sits close to `VCC` (near cutoff). Large negative input swings will quickly drive the transistor into cutoff clipping.',
    },
    {
      id: 't15-l2-6',
      num: 6,
      conceptTag: 'Beta Variation (Stiff Bias)',
      title: 'Effect of 3× Transistor Beta Variation on a Stiff Bias Network',
      vcc: pick([12, 15, 12, 15], seed),
      r1: pick([22000, 27000, 24000, 33000], seed),
      r2: pick([6800, 8200, 6800, 10000], seed),
      rc: pick([2200, 2200, 2700, 2700], seed),
      re: pick([1000, 1200, 1000, 1200], seed),
      beta: 80,
      beta2: 240,
      extraQuestion:
        'Compute the exact Q-point for `β1 = 80`, then repeat for `β2 = 240` (a 3× transistor manufacturing spread). Plot both Q-points on the DC load line and evaluate the bias stability.',
      interpretationNote:
        'Because `RTh ≪ (β+1)·RE` (stiff divider), tripling `β` from `80` to `240` shifts `ICQ` by only a few percent! This confirms why voltage-divider bias with emitter degeneration is standard in discrete CE stages.',
    },
    {
      id: 't15-l2-7',
      num: 7,
      conceptTag: 'Beta Variation (Weak Bias)',
      title: 'Q-Point Drift Under Beta Variation in a Poorly Stabilized Divider',
      vcc: pick([12, 15, 12, 15], seed),
      r1: pick([180000, 220000, 150000, 200000], seed),
      r2: pick([47000, 56000, 39000, 47000], seed),
      rc: pick([2200, 2700, 2200, 2700], seed),
      re: pick([470, 560, 470, 560], seed),
      beta: 70,
      beta2: 210,
      extraQuestion:
        'Determine the Q-point for `β1 = 70` and `β2 = 210`, plot both on the DC load line, and explain why this circuit exhibits much larger Q-point drift than a stiff divider.',
      interpretationNote:
        'Because `RTh` is comparable to `(β+1)·RE`, the denominator `RTh + (β+1)·RE` does not cancel `β`. As a result, a 3× increase in `β` shifts the Q-point dramatically up the DC load line toward saturation.',
    },
    {
      id: 't15-l2-8',
      num: 8,
      conceptTag: 'Low-Voltage 9 V Stage',
      title: 'DC Operating Point and Headroom of a 9 V Battery CE Stage',
      vcc: pick([9, 9, 10, 9], seed),
      r1: pick([33000, 39000, 33000, 27000], seed),
      r2: pick([10000, 12000, 10000, 8200], seed),
      rc: pick([2200, 2700, 2700, 2200], seed),
      re: pick([1000, 1000, 1000, 820], seed),
      beta: pick([120, 100, 150, 110], seed),
      extraQuestion:
        'Find the exact Q-point, DC load-line intercepts, and verify available collector-emitter headroom for this 9 V battery-powered amplifier.',
    },
    {
      id: 't15-l2-9',
      num: 9,
      conceptTag: 'Higher-Current Driver Bias',
      title: 'DC Analysis and Power Dissipation of a 4 mA CE Driver Stage',
      vcc: pick([18, 20, 18, 16], seed),
      r1: pick([27000, 33000, 24000, 22000], seed),
      r2: pick([6800, 8200, 6200, 6800], seed),
      rc: pick([1800, 2000, 1800, 1500], seed),
      re: pick([680, 820, 680, 680], seed),
      beta: pick([100, 110, 90, 100], seed),
      extraQuestion:
        'Calculate the complete DC operating point, construct the DC load line, and verify the quiescent transistor power dissipation `PD = VCEQ · ICQ`.',
    },
    {
      id: 't15-l2-10',
      num: 10,
      conceptTag: 'Thermal VBE Drift Analysis',
      title: 'Effect of Temperature-Induced VBE Drop on Q-Point Stability',
      vcc: pick([12, 15, 12, 15], seed),
      r1: pick([33000, 39000, 30000, 47000], seed),
      r2: pick([10000, 12000, 10000, 15000], seed),
      rc: pick([2200, 2700, 2200, 2700], seed),
      re: pick([1000, 1000, 1000, 1200], seed),
      beta: pick([100, 120, 100, 110], seed),
      vbe: 0.7,
      vbe2: 0.58,
      extraQuestion:
        'Evaluate the Q-point at `25°C` (`VBE = 0.70 V`) and at `85°C` (`VBE = 0.58 V`, assuming `−2 mV/°C`), plotting both Q-points on the DC load line.',
      interpretationNote:
        'When temperature rises by `60°C`, `VBE` falls by `0.12 V`, which slightly raises `IBQ` and `ICQ`. Because `VE` is around `2 V` (much larger than `0.12 V`), emitter degeneration keeps the thermal Q-point shift modest and prevents thermal runaway.',
    },
  ];

  const spec = specs[index % specs.length];
  return buildStandardLevel2(spec, seed);
}
