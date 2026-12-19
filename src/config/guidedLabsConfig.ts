import {
  GuidedLabActivationEntry,
  GuidedLabExperimentConfig,
} from '../types/guidedLab';
import {
  asNumber,
  determineActualTrend,
  evaluateNumericResponse,
  evaluateShortAnswerRubric,
  evaluateTrendResponse,
  formatEngFrequency,
} from '../utils/guidedLabEvaluator';

/**
 * ============================================================================
 * SELECTIVE GUIDED LEARNING LABORATORY — ACTIVATION REGISTRY
 * ============================================================================
 *
 * Each topic or subtopic can independently be configured as:
 *   enabled: true  -> Guided Learning Laboratory active alongside simulation
 *   enabled: false -> Existing Simulation / Normal Learning (untouched)
 *
 * Currently enabled ONLY for Topic 1.5 (first selected topic).
 * All other topics remain disabled and completely unchanged until selected.
 * ============================================================================
 */
export const GUIDED_LAB_ACTIVATION: Record<string, GuidedLabActivationEntry> = {
  '1.1': { topicId: '1.1', topicTitle: 'Introduction to Multistage Amplifiers', enabled: false },
  '1.2': { topicId: '1.2', topicTitle: 'Classification of Amplifiers', enabled: false },
  '1.3': { topicId: '1.3', topicTitle: 'Distortion in Amplifiers', enabled: false },
  '1.4': { topicId: '1.4', topicTitle: 'Coupling Schemes', enabled: false },
  '1.5': {
    topicId: '1.5',
    topicTitle: 'RC Coupled Amplifier using BJT',
    enabled: false,
    experimentId: 'exp-1-5-ce-freq-response',
  },
  '1.6': { topicId: '1.6', topicTitle: 'Cascaded RC Coupled BJT Amplifiers', enabled: false },
  '1.7': { topicId: '1.7', topicTitle: 'Cascode Amplifier', enabled: false },
  '1.8': { topicId: '1.8', topicTitle: 'Darlington Pair', enabled: false },
  '1.9': { topicId: '1.9', topicTitle: 'MOS Differential Pair', enabled: false },
  '1.10': { topicId: '1.10', topicTitle: 'MOS Differential Pair (Small-Signal)', enabled: false },
  '1.11': { topicId: '1.11', topicTitle: 'BJT Differential Pair', enabled: false },
  '1.12': { topicId: '1.12', topicTitle: 'Differential Amplifier Nonidealities', enabled: false },
};

/**
 * Topic-specific Guided Laboratory configurations.
 * Every evaluator and Level-4 worked explanation computes dynamically from
 * the simulator's real captured initial and modified readings.
 */
export const GUIDED_LAB_EXPERIMENTS: Record<string, GuidedLabExperimentConfig> = {
  'exp-1-5-ce-freq-response': {
    id: 'exp-1-5-ce-freq-response',
    topicId: '1.5',
    title: 'Frequency Response & Emitter Bypass Capacitor (CE) Investigation',
    aim: 'To investigate experimentally how changing the emitter bypass capacitor CE (while holding IC, RC, RL, and CC1 constant) affects midband gain |Avmid|, input resistance Rin, lower cutoff frequency fL, upper cutoff frequency fH, and bandwidth BW = fH − fL.',
    introduction:
      'In this voltage-divider biased Common-Emitter (CE) RC-coupled BJT amplifier, the emitter resistor RE stabilizes the DC bias point while the emitter bypass capacitor CE shorts RE for midband AC signals. In this guided laboratory, you will record initial baseline readings from the live simulator, disconnect CE while keeping IC, RC, RL, and CC1 constant, and analyze how midband gain, fL, fH, and bandwidth BW = fH − fL respond.',
    learningObjectives: [
      'Observe and record the initial circuit parameters (IC, RC, RL, CC1, CE) and baseline midband gain |Avmid|, fL, fH, and bandwidth BW.',
      'Adjust one specified circuit control (Bypass Cap CE) while holding IC, RC, RL, and CC1 constant.',
      'Measure and interpret the resulting changes in |Avmid|, Rin, fL, fH, CM,in, and BW = fH − fL directly from the live Bode plot and digital readouts.',
      'Explain the physical gain–bandwidth trade-off connecting emitter degeneration (RE) and Miller input capacitance CM,in = Cµ(1 + |Avmid|).',
    ],
    circuitAndEquipment: {
      summary:
        'Single-stage voltage-divider biased NPN Common-Emitter RC-coupled BJT amplifier (β = 100, RE = 1.0 kΩ) with live 1 Hz to 10 MHz Bode plot and real-time hybrid-π readouts.',
      circuitDiagramTitle: 'Single-Stage RC-Coupled Common-Emitter BJT Amplifier Schematic',
      componentsAndInstruments: [
        'Bypass Cap CE toggle button (CONNECTED vs. REMOVED / UNBYPASSED)',
        'DC Bias Current slider (IC: 0.5–4.0 mA)',
        'Collector Resistor slider (RC: 1.0–10.0 kΩ) and External Load slider (RL: 1.0–20.0 kΩ)',
        'Input Coupling Cap slider (CC1: 0.5–22.0 µF)',
        'Live 3-Region Bode Frequency Response Plot (1 Hz – 10 MHz) with −3 dB fL and fH markers',
      ],
    },
    initialConditions: {
      instructions:
        'Verify the initial circuit parameters on the left (IC = 1.3 mA, RC = 4.7 kΩ, RL = 4.7 kΩ, CC1 = 4.7 µF, and Bypass Cap CE = CONNECTED), then capture your Initial Readings before making any adjustment.',
      targetParameterNotes: [
        { parameter: 'Bypass Capacitor CE', target: 'CONNECTED' },
        { parameter: 'DC Bias Current (IC)', target: '1.3 mA (keep fixed)' },
        { parameter: 'Collector Resistor (RC)', target: '4.7 kΩ (keep fixed)' },
        { parameter: 'External Load (RL)', target: '4.7 kΩ (keep fixed)' },
        { parameter: 'Input Coupling Cap (CC1)', target: '4.7 µF (keep fixed)' },
      ],
      verifyInitialState: (ctx) => {
        const ceOn = Boolean(ctx.currentParams.ceBypassed);
        return ceOn
          ? {
              satisfied: true,
              message: 'Bypass Cap CE is CONNECTED — click "Capture Initial Readings" to lock your baseline.',
            }
          : {
              satisfied: false,
              message:
                'Click the "Bypass Cap CE" button in the simulation panel on the left so it shows CONNECTED before capturing Initial Readings.',
            };
      },
    },
    readingSpecs: [
      { key: 'avMag', label: 'Midband Gain |Avmid|', symbol: '|Avmid|', unit: 'V/V' },
      { key: 'avDb', label: 'Midband Gain (dB)', symbol: 'Avmid(dB)', unit: 'dB' },
      { key: 'riKohm', label: 'Input Resistance Rin', symbol: 'Rin', unit: 'kΩ' },
      { key: 'cMillerPf', label: 'Miller Cap CM,in', symbol: 'CM,in', unit: 'pF' },
      { key: 'fLHz', label: 'Lower Cutoff fL', symbol: 'fL', format: (v) => formatEngFrequency(asNumber(v)) },
      { key: 'fHHz', label: 'Upper Cutoff fH', symbol: 'fH', format: (v) => formatEngFrequency(asNumber(v)) },
      { key: 'bwHz', label: 'Bandwidth (fH − fL)', symbol: 'BW', format: (v) => formatEngFrequency(asNumber(v)) },
    ],
    operatingSteps: [
      {
        id: 'step-ce-toggle',
        stepNumber: 1,
        title: 'Disconnect Emitter Bypass Capacitor CE (One Parameter Only)',
        controlToUse: 'Bypass Cap CE button (top-right of Circuit Parameters)',
        parameterToChange: 'Bypass Cap CE',
        targetValueOrRange: 'Switch from CONNECTED → REMOVED (UNBYPASSED)',
        keepConstant: ['DC Bias Current IC', 'Collector Resistor RC', 'External Load RL', 'Input Coupling Cap CC1'],
        whatToObserve: [
          'Midband Gain |Avmid| KPI card and flat midband plateau height on the Bode plot',
          'Input Resistance Rin and Miller Cap CM,in readouts',
          'Lower Cutoff fL (blue marker), Upper Cutoff fH (amber marker), and Bandwidth BW',
        ],
        comparisonToMake:
          'Compare Initial Readings (CE connected) against Modified Readings (CE removed) across midband gain, fL, fH, and bandwidth BW = fH − fL.',
        verifyLiveState: (ctx) => {
          const ceOn = Boolean(ctx.currentParams.ceBypassed);
          if (ceOn) {
            return {
              satisfied: false,
              message:
                'Click the "Bypass Cap CE" toggle button on the left so it switches to REMOVED (UNBYPASSED).',
            };
          }
          if (ctx.initialParams) {
            const paramLabels: Record<string, string> = {
              icqMa: 'IC',
              rcKohm: 'RC',
              rlKohm: 'RL',
              cc1Uf: 'CC1',
            };
            const drifted: string[] = [];
            for (const key of ['icqMa', 'rcKohm', 'rlKohm', 'cc1Uf']) {
              if (Math.abs(asNumber(ctx.currentParams[key]) - asNumber(ctx.initialParams[key])) > 0.01) {
                drifted.push(paramLabels[key]);
              }
            }
            if (drifted.length > 0) {
              return {
                satisfied: false,
                message: `Keep ${drifted.join(', ')} at their initial values so only Bypass Cap CE changes.`,
              };
            }
          }
          return {
            satisfied: true,
            message:
              'Bypass Cap CE is REMOVED with IC, RC, RL, and CC1 unchanged — click "Capture Modified Readings".',
          };
        },
      },
    ],
    observationTableRows: [
      { id: 'obs-av', quantityLabel: 'Midband Voltage Gain |Avmid|', symbol: '|Avmid|', unit: 'V/V', readingKey: 'avMag', relTol: 0.05, absTol: 0.5 },
      { id: 'obs-fl', quantityLabel: 'Lower Cutoff Frequency fL', symbol: 'fL', unit: 'Hz', readingKey: 'fLHz', relTol: 0.06, absTol: 2 },
      { id: 'obs-fh', quantityLabel: 'Upper Cutoff Frequency fH', symbol: 'fH', unit: 'kHz / MHz', readingKey: 'fHHz', relTol: 0.06, absTol: 500 },
      { id: 'obs-bw', quantityLabel: 'Bandwidth BW = fH − fL', symbol: 'BW', unit: 'kHz / MHz', readingKey: 'bwHz', relTol: 0.06, absTol: 500 },
    ],
    observationQuestions: [
      {
        id: 'q-gain-trend',
        type: 'mcq',
        prompt: 'What happened to the midband voltage gain |Avmid| after your parameter adjustment?',
        relatedFormula: "Av = −gm·R'C / (1 + gm·RE)",
        options: [
          { value: 'increased', label: 'Increased' },
          { value: 'decreased', label: 'Decreased' },
          { value: 'unchanged', label: 'Remained unchanged' },
        ],
        evaluate: (ans, ctx) => {
          const initAv = asNumber(ctx.initialReadings?.avMag);
          const modAv = asNumber(ctx.modifiedReadings?.avMag);
          return evaluateTrendResponse(ans, {
            initialValue: initAv,
            modifiedValue: modAv,
            quantityName: 'midband voltage gain |Avmid|',
            principleExplanation:
              'With CE removed, unbypassed emitter resistance RE enters the AC emitter path, introducing series-current negative feedback via (1 + gm·RE) in the gain denominator and lowering |Avmid|.',
            directedReference:
              'Look at the Midband Gain |Avmid| KPI card on the left and the height of the flat midband region on the Bode plot.',
            incorrectHint:
              'Compare your captured Initial |Avmid| reading with your Modified |Avmid| reading in Stage 5 (Observe).',
          });
        },
        getHints: (ctx) => {
          const initAv = asNumber(ctx.initialReadings?.avMag);
          const modAv = asNumber(ctx.modifiedReadings?.avMag);
          return {
            level1Conceptual:
              'Think about how removing the AC bypass across RE introduces AC negative feedback in the emitter circuit.',
            level2Guided:
              'Check the indigo "Midband Gain |Avmid|" readout card at the top-left of the simulator and notice how the flat MIDBAND plateau shifted vertically on the Bode plot.',
            level3Detailed:
              "With CE connected, RE is shorted for AC so |Avmid| = gm·R'C. With CE removed, |Avmid| = gm·R'C / (1 + gm·RE). Because (1 + gm·RE) > 1, the midband gain drops sharply.",
            level4WorkedExample: `Using your actual captured readings: Initial |Avmid| = ${initAv.toFixed(1)} V/V and Modified |Avmid| = ${modAv.toFixed(1)} V/V. Since ${modAv.toFixed(1)} < ${initAv.toFixed(1)}, midband voltage gain decreased.`,
          };
        },
      },
      {
        id: 'q-fl-trend',
        type: 'mcq',
        prompt: 'What happened to the lower cutoff frequency fL?',
        relatedFormula: 'fLi = 1 / [ 2π · CC1 · (RS + Rin) ]',
        options: [
          { value: 'increased', label: 'Increased (shifted right to higher frequency)' },
          { value: 'decreased', label: 'Decreased (shifted left to lower frequency)' },
          { value: 'unchanged', label: 'Remained unchanged' },
        ],
        evaluate: (ans, ctx) => {
          const initFl = asNumber(ctx.initialReadings?.fLHz);
          const modFl = asNumber(ctx.modifiedReadings?.fLHz);
          return evaluateTrendResponse(ans, {
            initialValue: initFl,
            modifiedValue: modFl,
            quantityName: 'lower cutoff frequency fL',
            principleExplanation:
              'Unbypassed RE raises base input resistance Rib = rπ + (β + 1)·RE and total input resistance Rin = RB ∥ Rib. A larger Rin increases the input coupling time constant (RS + Rin)·CC1, lowering fLi and reducing overall fL.',
            directedReference:
              'Check the sky-blue "Lower Cutoff fL" card, the Input Resistance Rin card, and the blue fL dot on the Bode plot.',
            incorrectHint:
              'Compare your captured Initial fL and Modified fL values directly in Stage 5, and observe which way Rin moved.',
          });
        },
        getHints: (ctx) => {
          const initFl = asNumber(ctx.initialReadings?.fLHz);
          const modFl = asNumber(ctx.modifiedReadings?.fLHz);
          const initRi = asNumber(ctx.initialReadings?.riKohm);
          const modRi = asNumber(ctx.modifiedReadings?.riKohm);
          return {
            level1Conceptual:
              'Consider how input resistance Rin changes when RE is unbypassed, and how Rin appears in the denominator of the input coupling cutoff frequency fLi.',
            level2Guided:
              'Inspect the "Impedances (Rin, Rout)" card and the sky-blue "Lower Cutoff fL" card on the left, plus the blue fL marker on the Bode plot.',
            level3Detailed:
              'Removing CE increases Rib = rπ + (β + 1)·RE, which raises Rin = RB ∥ Rib. Since fLi = 1 / [2π·CC1·(RS + Rin)], a larger Rin increases the denominator and lowers fL.',
            level4WorkedExample: `From your captured readings: Rin increased from ${initRi.toFixed(2)} kΩ to ${modRi.toFixed(2)} kΩ, causing fL to drop from ${formatEngFrequency(initFl)} to ${formatEngFrequency(modFl)}. Therefore, fL decreased.`,
          };
        },
      },
      {
        id: 'q-fh-trend',
        type: 'mcq',
        prompt: 'What happened to the upper cutoff frequency fH?',
        relatedFormula: 'CM,in = Cµ · (1 + |Avmid|)',
        options: [
          { value: 'increased', label: 'Increased (shifted right to higher frequency)' },
          { value: 'decreased', label: 'Decreased (shifted left to lower frequency)' },
          { value: 'unchanged', label: 'Remained unchanged' },
        ],
        evaluate: (ans, ctx) => {
          const initFh = asNumber(ctx.initialReadings?.fHHz);
          const modFh = asNumber(ctx.modifiedReadings?.fHHz);
          return evaluateTrendResponse(ans, {
            initialValue: initFh,
            modifiedValue: modFh,
            quantityName: 'upper cutoff frequency fH',
            principleExplanation:
              'Lower midband gain shrinks the Miller multiplication factor (1 + |Avmid|), reducing CM,in dramatically and pushing the high-frequency pole fH to a much higher frequency.',
            directedReference:
              'Inspect the amber "Upper Cutoff fH" card (note kHz vs. MHz units and CM,in) and the amber fH marker on the Bode plot.',
            incorrectHint:
              'Compare your captured Initial fH and Modified fH values (checking kHz vs. MHz units) and look at how CM,in changed.',
          });
        },
        getHints: (ctx) => {
          const initFh = asNumber(ctx.initialReadings?.fHHz);
          const modFh = asNumber(ctx.modifiedReadings?.fHHz);
          const initCm = asNumber(ctx.initialReadings?.cMillerPf);
          const modCm = asNumber(ctx.modifiedReadings?.cMillerPf);
          return {
            level1Conceptual:
              'Recall how Miller input capacitance scales with voltage gain |Avmid|, and how total input capacitance governs the upper cutoff frequency fH.',
            level2Guided:
              'Look at the amber "Upper Cutoff fH" card (showing both fH and CM,in in pF) and observe where the amber fH marker moved on the Bode plot.',
            level3Detailed:
              "When |Avmid| falls, Miller capacitance CM,in = Cµ(1 + |Avmid|) becomes much smaller. Since fH ≈ 1 / [2π·R'sig·(Cπ + CM,in)], smaller input capacitance pushes fH higher.",
            level4WorkedExample: `In your simulator run: CM,in decreased from ${initCm.toFixed(0)} pF to ${modCm.toFixed(0)} pF, so fH rose from ${formatEngFrequency(initFh)} to ${formatEngFrequency(modFh)}. Therefore, fH increased.`,
          };
        },
      },
      {
        id: 'q-bw-trend',
        type: 'mcq',
        prompt: 'How did the amplifier bandwidth (BW = fH − fL) change?',
        relatedFormula: 'BW = fH − fL',
        options: [
          { value: 'increased', label: 'Increased (wider passband)' },
          { value: 'decreased', label: 'Decreased (narrower passband)' },
          { value: 'unchanged', label: 'Remained unchanged' },
        ],
        evaluate: (ans, ctx) => {
          const initBw = Math.max(
            0,
            asNumber(ctx.initialReadings?.fHHz) - asNumber(ctx.initialReadings?.fLHz)
          );
          const modBw = Math.max(
            0,
            asNumber(ctx.modifiedReadings?.fHHz) - asNumber(ctx.modifiedReadings?.fLHz)
          );
          return evaluateTrendResponse(ans, {
            initialValue: initBw,
            modifiedValue: modBw,
            quantityName: 'bandwidth (BW = fH − fL)',
            principleExplanation:
              'Because BW = fH − fL, raising fH (via reduced Miller capacitance) and lowering fL (via higher Rin) widens the midband passband substantially.',
            directedReference:
              'Check the "BW ≈ ..." label at the top-right of the Bode plot and the width of the shaded midband zone between fL and fH.',
            incorrectHint:
              'Compare BW(initial) = fH(initial) − fL(initial) with BW(modified) = fH(modified) − fL(modified) in Stage 5.',
          });
        },
        getHints: (ctx) => {
          const initBw = Math.max(
            0,
            asNumber(ctx.initialReadings?.fHHz) - asNumber(ctx.initialReadings?.fLHz)
          );
          const modBw = Math.max(
            0,
            asNumber(ctx.modifiedReadings?.fHHz) - asNumber(ctx.modifiedReadings?.fLHz)
          );
          return {
            level1Conceptual:
              'Bandwidth is the frequency span between fL and fH.',
            level2Guided:
              'Look at the shaded midband band between the blue fL line and amber fH line on the Bode plot, and read the "BW ≈" indicator at the top-right of the graph.',
            level3Detailed:
              'Since BW = fH − fL, an increase in fH combined with a decrease in fL directly increases the bandwidth BW.',
            level4WorkedExample: `Using your actual readings: Initial BW = ${formatEngFrequency(initBw)} and Modified BW = ${formatEngFrequency(modBw)}. Because ${formatEngFrequency(modBw)} > ${formatEngFrequency(initBw)}, the bandwidth increased.`,
          };
        },
      },
      {
        id: 'q-bw-numeric',
        type: 'numeric',
        prompt: 'Calculate the modified bandwidth BW = fH − fL from your captured Modified Readings (enter in MHz or kHz, e.g., 15.4 MHz or 15400 kHz).',
        relatedFormula: 'BW = fH − fL',
        unit: 'kHz (or MHz)',
        placeholder: 'e.g. 15.4 MHz or 15400 kHz',
        evaluate: (ans, ctx) => {
          const modFl = asNumber(ctx.modifiedReadings?.fLHz);
          const modFh = asNumber(ctx.modifiedReadings?.fHHz);
          const expectedBwKhz = Math.max(0, modFh - modFl) / 1e3;
          return evaluateNumericResponse(ans, {
            expectedValue: expectedBwKhz,
            relTol: 0.05,
            absTol: 2.0,
            unit: 'kHz',
            baseUnit: 'kHz',
            principleExplanation:
              'Bandwidth is computed directly from the upper and lower −3 dB frequencies as BW = fH − fL (converting both frequencies to a common unit first).',
            directedReference:
              'Read Modified fH and Modified fL in Stage 5 (or the top-right "BW ≈" readout on the Bode plot) and check MHz vs. kHz units.',
            partialHint:
              'You are close—verify your unit conversion (1 MHz = 1000 kHz) and re-check fH − fL.',
            incorrectHint:
              'Convert both Modified fH and Modified fL to the same unit (either both in kHz or both in MHz) and compute BW = fH − fL.',
          });
        },
        getHints: (ctx) => {
          const modFl = asNumber(ctx.modifiedReadings?.fLHz);
          const modFh = asNumber(ctx.modifiedReadings?.fHHz);
          const bwHz = Math.max(0, modFh - modFl);
          return {
            level1Conceptual:
              'Subtract the lower cutoff frequency from the upper cutoff frequency using consistent units.',
            level2Guided:
              'Read the Modified fH and fL values in Stage 5 (Observe Updated Simulation) or compare against the "BW ≈" readout above the Bode plot.',
            level3Detailed:
              'Use BW = fH − fL. Remember 1 MHz = 1000 kHz and 1 kHz = 1000 Hz, so when fH is in MHz and fL is a few Hz, fH − fL ≈ fH.',
            level4WorkedExample: `From your captured Modified Readings: fH = ${formatEngFrequency(modFh)} (${(modFh / 1e3).toFixed(1)} kHz) and fL = ${formatEngFrequency(modFl)} (${(modFl / 1e3).toFixed(3)} kHz). Therefore, BW = ${(modFh / 1e3).toFixed(1)} − ${(modFl / 1e3).toFixed(3)} ≈ ${(bwHz / 1e3).toFixed(1)} kHz (${formatEngFrequency(bwHz)}).`,
          };
        },
      },
      {
        id: 'q-why-explain',
        type: 'short-answer',
        prompt: 'Explain why these changes in midband gain, cutoff frequencies, and bandwidth occurred when CE was disconnected.',
        placeholder: 'Describe the role of unbypassed RE negative feedback, higher Rin, reduced Miller capacitance CM,in, and wider bandwidth...',
        evaluate: (ans) =>
          evaluateShortAnswerRubric(ans, {
            requiredConcepts: [
              {
                label: 'unbypassed RE negative feedback reducing gain',
                keywords: ['re', 'emitter', 'feedback', 'degeneration', 'gain'],
              },
              {
                label: 'reduced Miller capacitance CM,in raising fH / bandwidth',
                keywords: ['miller', 'cm', 'capacitance', 'fh', 'bandwidth', 'cutoff'],
              },
            ],
            principleExplanation:
              'Removing CE leaves RE unbypassed for AC, adding emitter negative feedback that lowers |Avmid| by (1 + gm·RE) and raises Rin. The reduced gain shrinks Miller input capacitance CM,in = Cµ(1 + |Avmid|), raising fH, while higher Rin lowers fL—together widening bandwidth BW = fH − fL.',
            directedReference:
              'Review the "Notice Gain–Bandwidth Trade-Off" callout directly below the Bode plot and the CM,in readout in the amber Upper Cutoff card.',
            incorrectHint:
              'Connect two physical causes: (1) how unbypassed RE introduces negative feedback to lower gain, and (2) how lower gain shrinks Miller capacitance CM,in to increase fH and bandwidth.',
          }),
        getHints: (ctx) => {
          const initAv = asNumber(ctx.initialReadings?.avMag);
          const modAv = asNumber(ctx.modifiedReadings?.avMag);
          const initBw = asNumber(ctx.initialReadings?.bwHz);
          const modBw = asNumber(ctx.modifiedReadings?.bwHz);
          return {
            level1Conceptual:
              'Link midband negative feedback across RE to the high-frequency Miller effect.',
            level2Guided:
              'Check the "Notice Gain–Bandwidth Trade-Off" note at the bottom of the simulation panel alongside the |Avmid| and CM,in cards.',
            level3Detailed:
              'Unbypassed RE adds AC negative feedback (lowering gain by 1 + gm·RE and raising Rin). Lower gain cuts CM,in = Cµ(1 + |Avmid|), which raises fH and increases bandwidth.',
            level4WorkedExample: `In your measurements, removing CE dropped |Avmid| from ${initAv.toFixed(1)} V/V to ${modAv.toFixed(1)} V/V due to RE negative feedback, which sharply reduced Miller capacitance CM,in and expanded bandwidth from ${formatEngFrequency(initBw)} to ${formatEngFrequency(modBw)}.`,
          };
        },
      },
    ],
    knowledgeCheckQuestions: [
      {
        id: 'kc-ri-effect',
        type: 'mcq',
        prompt: 'Why did disconnecting CE increase the amplifier input resistance Rin = RB ∥ Rib?',
        relatedFormula: 'Rib = rπ + (β + 1)·RE',
        options: [
          { value: 'reflected-re', label: 'Unbypassed RE adds the reflected term (β + 1)·RE to base input resistance Rib' },
          { value: 'smaller-rpi', label: 'Transistor rπ decreased because DC bias current IC changed' },
          { value: 'cc1-short', label: 'Coupling capacitor CC1 increased in capacitance' },
        ],
        evaluate: (ans) =>
          ans === 'reflected-re'
            ? {
                verdict: 'correct',
                headline: 'Correct — emitter degeneration magnifies RE by (β + 1)',
                feedback: 'Unbypassed RE reflects to the Base terminal as (β + 1)·RE, raising Rib and Rin.',
                principleExplanation:
                  'Since AC emitter current is ie = (β + 1)·ib, the voltage across RE per unit base current is (β + 1)·RE, giving Rib = rπ + (β + 1)·RE while DC bias IC remains unchanged.',
              }
            : {
                verdict: 'incorrect',
                headline: 'Check how RE enters Rib (and notice IC stayed constant)',
                feedback: 'Review the base input resistance formula Rib = rπ + (β + 1)·RE and check whether gm or rπ changed when CE toggled.',
                directedReference: 'Compare the Hybrid-π (gm, rπ) card vs. the Impedances (Rin, Rout) card when toggling Bypass Cap CE.',
              },
        getHints: (ctx) => ({
          level1Conceptual: 'Recall whether CE affects DC bias (IC, gm, rπ) or only the AC emitter path.',
          level2Guided: 'Toggle Bypass Cap CE on the left and watch the Hybrid-π (gm, rπ) card versus the Impedances (Rin, Rout) card.',
          level3Detailed: 'CE is an open circuit at DC, so IC, gm, and rπ do not change; only the AC term (β + 1)·RE appears in Rib = rπ + (β + 1)·RE.',
          level4WorkedExample: `In your captured run, Rin rose from ${asNumber(ctx.initialReadings?.riKohm).toFixed(2)} kΩ (CE connected) to ${asNumber(ctx.modifiedReadings?.riKohm).toFixed(2)} kΩ (CE removed) solely due to the reflected (β + 1)·RE term.`,
        }),
      },
      {
        id: 'kc-gbw-tradeoff',
        type: 'mcq',
        prompt: 'Which statement accurately describes the gain–bandwidth trade-off demonstrated by your measurements?',
        options: [
          { value: 'tradeoff', label: 'Trading away midband voltage gain reduces Miller capacitance CM,in and extends fH and bandwidth' },
          { value: 'both-max', label: 'Removing CE maximizes midband voltage gain and bandwidth at the same time' },
          { value: 'independent', label: 'Upper cutoff frequency fH is completely unaffected by midband gain |Avmid|' },
        ],
        evaluate: (ans, ctx) => {
          const initBw = asNumber(ctx.initialReadings?.bwHz);
          const modBw = asNumber(ctx.modifiedReadings?.bwHz);
          const bwTrend = determineActualTrend(initBw, modBw);
          return ans === 'tradeoff'
            ? {
                verdict: 'correct',
                headline: 'Correct understanding of the gain–bandwidth trade-off',
                feedback: `Confirmed directly by your run (bandwidth ${bwTrend} when midband gain decreased).`,
                principleExplanation:
                  'Miller multiplication links |Avmid| directly to CM,in = Cµ(1 + |Avmid|), so lower midband gain yields wider high-frequency bandwidth.',
              }
            : {
                verdict: 'incorrect',
                headline: 'Compare the directions of |Avmid| and BW in your data',
                feedback: 'Did midband gain and bandwidth move in the same direction or opposite directions?',
                directedReference: 'Compare Initial vs. Modified values of |Avmid|, CM,in, and BW in Stage 5.',
              };
        },
        getHints: (ctx) => ({
          level1Conceptual: 'Check whether gain and bandwidth moved together or traded off against each other.',
          level2Guided: 'Look at the Bode plot plateau height (gain) versus the shaded midband width (bandwidth) when toggling CE.',
          level3Detailed: 'Lower |Avmid| reduces CM,in = Cµ(1 + |Avmid|), pushing fH higher and increasing bandwidth.',
          level4WorkedExample: `Your captured readings showed |Avmid| changing from ${asNumber(ctx.initialReadings?.avMag).toFixed(1)} to ${asNumber(ctx.modifiedReadings?.avMag).toFixed(1)} V/V while BW changed from ${formatEngFrequency(asNumber(ctx.initialReadings?.bwHz))} to ${formatEngFrequency(asNumber(ctx.modifiedReadings?.bwHz))}.`,
        }),
      },
    ],
    relevantEquations: [
      { label: 'Midband Stage Gain', formula: "Av = −(β·R'C) / [ rπ + (β + 1)·RE ] ≈ −gm·R'C / (1 + gm·RE)" },
      { label: 'Base & Total Input Resistance', formula: 'Rib = rπ + (β + 1)·RE   ,   Rin = RB ∥ Rib' },
      { label: 'Input Lower Cutoff Frequency', formula: 'fLi = 1 / [ 2π · CC1 · (RS + Rin) ]' },
      { label: 'Miller Input Capacitance', formula: 'CM,in = Cµ · (1 + |Avmid|)' },
      { label: 'Upper Cutoff Frequency', formula: "fH ≈ 1 / [ 2π · (RS ∥ Rin) · (Cπ + CM,in) ]" },
      { label: 'Amplifier Bandwidth', formula: 'BW = fH − fL' },
    ],
    generateResultSummary: (ctx) => {
      const initAv = asNumber(ctx.initialReadings?.avMag);
      const modAv = asNumber(ctx.modifiedReadings?.avMag);
      const initRi = asNumber(ctx.initialReadings?.riKohm);
      const modRi = asNumber(ctx.modifiedReadings?.riKohm);
      const initFl = asNumber(ctx.initialReadings?.fLHz);
      const modFl = asNumber(ctx.modifiedReadings?.fLHz);
      const initFh = asNumber(ctx.initialReadings?.fHHz);
      const modFh = asNumber(ctx.modifiedReadings?.fHHz);
      const initBw = Math.max(0, initFh - initFl);
      const modBw = Math.max(0, modFh - modFl);
      return `Disconnecting emitter bypass capacitor CE (with IC, RC, RL, and CC1 held constant) changed midband voltage gain |Avmid| from ${initAv.toFixed(1)} V/V to ${modAv.toFixed(1)} V/V, input resistance Rin from ${initRi.toFixed(2)} kΩ to ${modRi.toFixed(2)} kΩ, lower cutoff frequency fL from ${formatEngFrequency(initFl)} to ${formatEngFrequency(modFl)}, upper cutoff frequency fH from ${formatEngFrequency(initFh)} to ${formatEngFrequency(modFh)}, and bandwidth BW = fH − fL from ${formatEngFrequency(initBw)} to ${formatEngFrequency(modBw)}.`;
    },
    conclusionPoints: [
      'Removing emitter bypass capacitor CE introduces unbypassed emitter resistance RE into the AC circuit, reducing midband voltage gain |Avmid| through negative feedback while raising input resistance Rin.',
      'Higher input resistance Rin increases the input coupling time constant (RS + Rin)·CC1, lowering the lower cutoff frequency fL.',
      'Lower midband gain shrinks Miller input capacitance CM,in = Cµ(1 + |Avmid|), extending the upper cutoff frequency fH and substantially widening bandwidth BW = fH − fL.',
    ],
  },
};

/**
 * Returns true ONLY when the website owner has explicitly enabled the Guided
 * Learning Laboratory for the given topic/subtopic ID.
 */
export function isGuidedLabEnabled(topicId: string): boolean {
  const entry = GUIDED_LAB_ACTIVATION[topicId];
  return Boolean(entry?.enabled && entry.experimentId && GUIDED_LAB_EXPERIMENTS[entry.experimentId]);
}

/**
 * Retrieves the topic-specific Guided Laboratory configuration ONLY if the
 * topic is explicitly enabled. Returns null for all non-selected topics.
 */
export function getGuidedLabConfig(topicId: string): GuidedLabExperimentConfig | null {
  const entry = GUIDED_LAB_ACTIVATION[topicId];
  if (!entry?.enabled || !entry.experimentId) return null;
  return GUIDED_LAB_EXPERIMENTS[entry.experimentId] ?? null;
}
