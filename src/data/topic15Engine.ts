/**
 * Exact Engineering Circuit Analysis Engine for Topic 1.5:
 * Single-Stage Voltage-Divider Biased Common-Emitter RC-Coupled BJT Amplifier.
 *
 * All calculations use SI units internally (V, A, Ω, S) and provide formatted
 * textbook outputs so circuit diagrams, DC load lines, AC waveforms, steps,
 * and answer verification share one consistent mathematical model.
 */

export type ProblemLevel = 1 | 2 | 3 | 4;

export type DiagramKind =
  | 'simple-dc'
  | 'full-rc-coupled'
  | 'dc-equivalent'
  | 'thevenin-equivalent'
  | 'ac-equivalent'
  | 'hybrid-pi'
  | 'dc-load-line'
  | 'ac-gain-wave';

export interface CircuitConfig {
  vcc: number; // V
  r1?: number; // Ω
  r2?: number; // Ω
  rc?: number; // Ω
  re?: number; // Ω (total DC emitter resistance = re1 + re2 when split)
  re1?: number; // Ω (unbypassed portion when partially bypassed)
  re2?: number; // Ω (bypassed portion when partially bypassed)
  rl?: number; // Ω (load resistor, omitted when unloaded)
  rsig?: number; // Ω (signal source resistance, 0 when ideal)
  c1Label?: string; // e.g. '10 µF'
  c2Label?: string; // e.g. '10 µF'
  ceLabel?: string; // e.g. '100 µF'
  hasCapacitors?: boolean;
  hasCeBypass?: boolean; // true = CE bypasses RE (or RE2 if split); false = unbypassed
  beta?: number;
  vbe?: number; // V (default 0.7 V)
  vt?: number; // V (default 0.025 V)
  va?: number; // Early voltage V (undefined / Infinity => neglected)
  // Optional explicit node annotations for Level 1 simple schematics
  annotations?: {
    vb?: string;
    ve?: string;
    vc?: string;
    vce?: string;
    ib?: string;
    ic?: string;
    ie?: string;
  };
  highlightTarget?: string;
}

export interface DcSolution {
  vTh: number; // V
  rTh: number; // Ω
  ib: number; // A
  ic: number; // A
  ie: number; // A
  vb: number; // V
  ve: number; // V
  vc: number; // V
  vce: number; // V
  vceCutoff: number; // V (= VCC)
  icSat: number; // A (= VCC / (RC + RE/α), consistent with exact VCE equation)
  icSatApprox: number; // A (= VCC / (RC + RE))
  region: 'Active' | 'Saturation' | 'Cutoff';
  stiffnessRatio: number; // (β + 1)·RE / RTh
}

export interface AcSolution {
  gm: number; // S (A/V)
  rPi: number; // Ω
  reSmall: number; // Ω (r_e = VT / IE)
  ro: number; // Ω (Infinity if Early effect neglected)
  rB: number; // Ω (R1 ∥ R2)
  rIb: number; // Ω (transistor input resistance looking into base)
  rIn: number; // Ω (total amplifier input resistance = RB ∥ Rib)
  rOut: number; // Ω (output resistance looking back into collector)
  rLoadAc: number; // Ω (effective AC collector load)
  avMid: number; // V/V (vo / vi, negative due to 180° CE inversion)
  avs: number; // V/V (vo / vs, accounting for Rsig)
  avBypassed: number; // V/V (for comparison with CE connected)
  avUnbypassed: number; // V/V (for comparison without CE)
  rInBypassed: number; // Ω
  rInUnbypassed: number; // Ω
}

export interface AnswerCheckItem {
  id: string;
  label: string;
  symbol: string;
  unit: string;
  expected: number;
  /** Relative tolerance (e.g. 0.03 = ±3%) */
  relTol?: number;
  /** Minimum absolute tolerance (e.g. 0.05 V) */
  absTol?: number;
  /** Whether sign must match (default true; set false for magnitude questions) */
  checkSign?: boolean;
  hintValue?: string;
}

export interface LoadLinePlotData {
  vcc: number;
  icSatMa: number;
  qPoint: { vce: number; icMa: number; label: string };
  secondaryQPoint?: { vce: number; icMa: number; label: string };
  targetQPoint?: { vce: number; icMa: number; label: string };
  regionText: string;
  title?: string;
}

export interface AcWavePlotData {
  viPeakMv: number;
  avPrimary: number;
  primaryLabel: string;
  avSecondary?: number;
  secondaryLabel?: string;
  title?: string;
}

export interface SolutionStep {
  stepNumber: number;
  heading: string;
  formula?: string;
  calculation?: string;
  explanation: string;
  bullets?: string[];
  diagram?: DiagramKind;
  diagramCaption?: string;
  loadLine?: LoadLinePlotData;
  acWave?: AcWavePlotData;
  summaryTable?: {
    parameter: string;
    target: string;
    verified: string;
    status: string;
  }[];
}

export interface Topic15Problem {
  id: string;
  level: ProblemLevel;
  numberInLevel: number;
  conceptTag: string;
  title: string;
  statement: string;
  givenData: { label: string; value: string }[];
  requiredQuantities: string[];
  assumptions: string[];
  keyFormulas: string[];
  hint: string;
  circuit: CircuitConfig;
  primaryDiagram: DiagramKind;
  primaryDiagramTitle: string;
  /** Optional additional circuit views accessible in View Circuit drawer */
  secondaryDiagrams?: { kind: DiagramKind; title: string }[];
  loadLineData?: LoadLinePlotData;
  acWaveData?: AcWavePlotData;
  steps: SolutionStep[];
  finalAnswers: { label: string; value: string }[];
  interpretation: string;
  answerChecks: AnswerCheckItem[];
  variantSeed?: number;
}

// ============================================================================
// STANDARD E24 RESISTOR SERIES & HELPERS
// ============================================================================

const E24_BASE = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0,
  3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1,
];

export function nearestE24(ohms: number): number {
  if (ohms <= 0) return 100;
  const exp = Math.floor(Math.log10(ohms));
  const mult = Math.pow(10, exp);
  const norm = ohms / mult;
  let best = E24_BASE[0] * mult;
  let bestErr = Math.abs(best - ohms);
  for (const b of E24_BASE) {
    const cand = b * mult;
    const err = Math.abs(cand - ohms);
    if (err < bestErr) {
      bestErr = err;
      best = cand;
    }
  }
  // Check next decade 1.0 * 10^(exp+1)
  const nextDec = 10 * mult;
  if (Math.abs(nextDec - ohms) < bestErr) {
    best = nextDec;
  }
  return Math.round(best);
}

export function parallel(...values: number[]): number {
  let invSum = 0;
  for (const v of values) {
    if (!Number.isFinite(v) || v <= 0) continue;
    invSum += 1 / v;
  }
  return invSum > 0 ? 1 / invSum : Infinity;
}

export function fmtOhm(ohms: number): string {
  if (!Number.isFinite(ohms)) return '∞';
  if (ohms >= 1e6) return `${(ohms / 1e6).toFixed(2)} MΩ`;
  if (ohms >= 1e3) {
    const k = ohms / 1e3;
    if (Math.abs(k - Math.round(k)) < 0.005) return `${Math.round(k)} kΩ`;
    if (Math.abs(k * 10 - Math.round(k * 10)) < 0.02) return `${k.toFixed(1)} kΩ`;
    return `${k.toFixed(2)} kΩ`;
  }
  if (Math.abs(ohms - Math.round(ohms)) < 0.05) return `${Math.round(ohms)} Ω`;
  return `${ohms.toFixed(1)} Ω`;
}

export function fmtV(v: number, digits = 2): string {
  return `${v.toFixed(digits)} V`;
}

export function fmtMa(amps: number, digits = 2): string {
  return `${(amps * 1e3).toFixed(digits)} mA`;
}

export function fmtUa(amps: number, digits = 2): string {
  return `${(amps * 1e6).toFixed(digits)} µA`;
}

export function fmtMs(siemens: number, digits = 2): string {
  return `${(siemens * 1e3).toFixed(digits)} mS`;
}

export function roundTo(val: number, digits = 2): number {
  const f = Math.pow(10, digits);
  return Math.round(val * f) / f;
}

// ============================================================================
// EXACT DC OPERATING POINT SOLVER
// ============================================================================

export function solveDcExact(params: {
  vcc: number;
  r1: number;
  r2: number;
  rc: number;
  re: number;
  beta: number;
  vbe?: number;
  vceSat?: number;
}): DcSolution {
  const { vcc, r1, r2, rc, re, beta, vbe = 0.7, vceSat = 0.2 } = params;
  const vTh = vcc * (r2 / (r1 + r2));
  const rTh = parallel(r1, r2);
  const alpha = beta / (beta + 1);
  // Exact slope resistance matching VCE = VCC - IC*RC - IE*RE = VCC - IC*(RC + RE/α)
  const rDcExact = rc + re / alpha;
  const icSat = vcc / rDcExact;
  const icSatApprox = vcc / (rc + re);
  const stiffnessRatio = ((beta + 1) * re) / rTh;

  if (vTh <= vbe) {
    return {
      vTh,
      rTh,
      ib: 0,
      ic: 0,
      ie: 0,
      vb: vTh,
      ve: 0,
      vc: vcc,
      vce: vcc,
      vceCutoff: vcc,
      icSat,
      icSatApprox,
      region: 'Cutoff',
      stiffnessRatio,
    };
  }

  const ibActive = (vTh - vbe) / (rTh + (beta + 1) * re);
  const icActive = beta * ibActive;
  const ieActive = (beta + 1) * ibActive;
  const vceActive = vcc - icActive * rc - ieActive * re;

  if (vceActive <= vceSat) {
    // Solve exact 2x2 saturation KVL equations:
    // (rTh + re)*IB + re*IC = vTh - vbe
    // re*IB + (rc + re)*IC = vcc - vceSat
    const a11 = rTh + re;
    const a12 = re;
    const a21 = re;
    const a22 = rc + re;
    const b1 = vTh - vbe;
    const b2 = vcc - vceSat;
    const det = a11 * a22 - a12 * a21;
    const ibSat = Math.max(0, (b1 * a22 - b2 * a12) / det);
    const icSatOp = Math.max(0, (a11 * b2 - a21 * b1) / det);
    const ieSatOp = ibSat + icSatOp;
    const veSat = ieSatOp * re;
    const vbSat = veSat + vbe;
    const vcSat = vcc - icSatOp * rc;
    return {
      vTh,
      rTh,
      ib: ibSat,
      ic: icSatOp,
      ie: ieSatOp,
      vb: vbSat,
      ve: veSat,
      vc: vcSat,
      vce: vceSat,
      vceCutoff: vcc,
      icSat: vcc / (rc + re),
      icSatApprox,
      region: 'Saturation',
      stiffnessRatio,
    };
  }

  const ve = ieActive * re;
  const vb = ve + vbe;
  const vc = vcc - icActive * rc;

  return {
    vTh,
    rTh,
    ib: ibActive,
    ic: icActive,
    ie: ieActive,
    vb,
    ve,
    vc,
    vce: vceActive,
    vceCutoff: vcc,
    icSat,
    icSatApprox,
    region: 'Active',
    stiffnessRatio,
  };
}

// ============================================================================
// EXACT AC SMALL-SIGNAL MIDBAND SOLVER
// ============================================================================

export function solveAcSmallSignal(params: {
  dc: DcSolution;
  r1: number;
  r2: number;
  rc: number;
  reTotal: number;
  reUnbypassed: number;
  beta: number;
  rl?: number;
  rsig?: number;
  va?: number;
  vt?: number;
}): AcSolution {
  const {
    dc,
    r1,
    r2,
    rc,
    reTotal,
    reUnbypassed,
    beta,
    rl = Infinity,
    rsig = 0,
    va = Infinity,
    vt = 0.025,
  } = params;

  const gm = dc.ic / vt;
  const rPi = beta / gm;
  const reSmall = vt / dc.ie;
  const ro = Number.isFinite(va) ? va / dc.ic : Infinity;
  const rB = parallel(r1, r2);

  // Transistor input resistance looking into base (neglecting ro feedback for unbypassed RE)
  const rIb = reUnbypassed > 0 ? rPi + (beta + 1) * reUnbypassed : rPi;
  const rIn = parallel(rB, rIb);

  // Output resistance looking back into collector terminal
  const rOut =
    reUnbypassed === 0
      ? parallel(rc, ro)
      : Number.isFinite(ro)
      ? parallel(rc, ro * (1 + gm * parallel(reUnbypassed, rPi + parallel(rB, rsig))))
      : rc;

  // Effective AC load resistance at collector
  const rLoadAc = reUnbypassed === 0 ? parallel(rc, rl, ro) : parallel(rc, rl);

  // Midband voltage gain vo / vi
  const avMid =
    reUnbypassed === 0
      ? -gm * rLoadAc
      : -(beta * rLoadAc) / (rPi + (beta + 1) * reUnbypassed);

  const avs = rsig > 0 ? avMid * (rIn / (rsig + rIn)) : avMid;

  // Comparison values (fully bypassed vs fully unbypassed)
  const rLoadBypassed = parallel(rc, rl, ro);
  const avBypassed = -gm * rLoadBypassed;
  const rLoadUnb = parallel(rc, rl);
  const avUnbypassed = -(beta * rLoadUnb) / (rPi + (beta + 1) * reTotal);
  const rInBypassed = parallel(rB, rPi);
  const rInUnbypassed = parallel(rB, rPi + (beta + 1) * reTotal);

  return {
    gm,
    rPi,
    reSmall,
    ro,
    rB,
    rIb,
    rIn,
    rOut,
    rLoadAc,
    avMid,
    avs,
    avBypassed,
    avUnbypassed,
    rInBypassed,
    rInUnbypassed,
  };
}

// ============================================================================
// STUDENT ANSWER TOLERANCE EVALUATOR
// ============================================================================

export function evaluateNumericAnswer(
  rawInput: string,
  check: AnswerCheckItem
): {
  status: 'empty' | 'invalid' | 'correct' | 'close' | 'incorrect';
  parsed?: number;
  message: string;
} {
  const cleaned = rawInput.trim().replace(/,/g, '').replace(/\u2212/g, '-');
  if (!cleaned) {
    return { status: 'empty', message: 'Enter a numerical value to check.' };
  }
  const num = Number(cleaned);
  if (!Number.isFinite(num)) {
    return {
      status: 'invalid',
      message: 'Please enter a valid number (without units).',
    };
  }

  const relTol = check.relTol ?? 0.03; // ±3% default rounding tolerance
  const absTol = check.absTol ?? 0.05;
  const checkSign = check.checkSign ?? true;

  const target = checkSign ? check.expected : Math.abs(check.expected);
  const candidate = checkSign ? num : Math.abs(num);

  // Check sign mismatch explicitly when sign matters
  if (checkSign && check.expected < 0 && num > 0) {
    const magErr = Math.abs(Math.abs(num) - Math.abs(check.expected));
    const allowedMag = Math.max(absTol, Math.abs(check.expected) * relTol);
    if (magErr <= allowedMag) {
      return {
        status: 'close',
        parsed: num,
        message: `Magnitude is right, but remember the 180° CE phase inversion (expected negative sign).`,
      };
    }
  }

  const diff = Math.abs(candidate - target);
  const allowed = Math.max(absTol, Math.abs(target) * relTol);

  if (diff <= allowed) {
    return {
      status: 'correct',
      parsed: num,
      message: `Correct (within textbook rounding tolerance of ${check.expected.toFixed(2)} ${check.unit}).`,
    };
  }

  if (diff <= allowed * 2.5) {
    return {
      status: 'close',
      parsed: num,
      message: `Close, but outside rounding tolerance. Re-check intermediate rounding or formula substitution.`,
    };
  }

  return {
    status: 'incorrect',
    parsed: num,
    message: `Not quite right. Review the formula, units (${check.unit}), or use the Hint.`,
  };
}
