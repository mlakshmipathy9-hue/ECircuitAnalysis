import {
  GuidedLabEvaluationResult,
  GuidedLabReadingSpec,
  GuidedLabValue,
} from '../types/guidedLab';

/**
 * Deterministic Simulation-Based Evaluation Utilities
 *
 * All grading operates directly on live captured simulation readings rather
 * than hardcoded assumed trends, guaranteeing that feedback never contradicts
 * the circuit simulator's actual calculated values.
 */

export function asNumber(value: GuidedLabValue | undefined | null, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

export function formatReadingValue(
  value: GuidedLabValue | undefined | null,
  spec: GuidedLabReadingSpec
): string {
  if (value === undefined || value === null) return '—';
  if (spec.format) return spec.format(value);
  if (typeof value === 'boolean') return value ? 'ON / Connected' : 'OFF / Removed';
  if (typeof value === 'number') {
    const formatted = Math.abs(value) >= 100 ? value.toFixed(1) : value.toFixed(2);
    return spec.unit ? `${formatted} ${spec.unit}` : formatted;
  }
  return spec.unit ? `${value} ${spec.unit}` : String(value);
}

export function formatEngFrequency(hz: number): string {
  if (!Number.isFinite(hz)) return '—';
  const abs = Math.abs(hz);
  if (abs >= 1e6) return `${(hz / 1e6).toFixed(2)} MHz`;
  if (abs >= 1e3) return `${(hz / 1e3).toFixed(1)} kHz`;
  return `${hz.toFixed(1)} Hz`;
}

/**
 * Parse a student-entered numeric string with optional engineering suffix
 * (Hz, kHz, MHz, kΩ, Ω, dB, pF, µF, V/V, mA, etc.).
 */
export function parseStudentNumeric(
  raw: string,
  expectedBaseUnit?: 'Hz' | 'kHz' | 'MHz' | 'plain'
): number | null {
  const cleaned = raw.trim().replace(/,/g, '');
  if (!cleaned) return null;

  const match = cleaned.match(/^([+-]?\d*\.?\d+(?:e[+-]?\d+)?)\s*([a-zA-Zµμ/%Ω]*)/i);
  if (!match) return null;

  const num = parseFloat(match[1]);
  if (!Number.isFinite(num)) return null;

  const suffix = (match[2] || '').toLowerCase();
  if (expectedBaseUnit === 'Hz') {
    if (suffix === 'mhz') return num * 1e6;
    if (suffix === 'khz') return num * 1e3;
    return num;
  }
  if (expectedBaseUnit === 'kHz') {
    if (suffix === 'mhz') return num * 1e3;
    if (suffix === 'hz') return num / 1e3;
    return num;
  }
  if (expectedBaseUnit === 'MHz') {
    if (suffix === 'khz') return num / 1e3;
    if (suffix === 'hz') return num / 1e6;
    return num;
  }
  return num;
}

export interface NumericEvalOptions {
  expectedValue: number;
  relTol?: number;
  absTol?: number;
  unit?: string;
  baseUnit?: 'Hz' | 'kHz' | 'MHz' | 'plain';
  checkSign?: boolean;
  principleExplanation: string;
  directedReference: string;
  partialHint: string;
  incorrectHint: string;
}

export function evaluateNumericResponse(
  studentInput: string,
  options: NumericEvalOptions
): GuidedLabEvaluationResult {
  const {
    expectedValue,
    relTol = 0.05,
    absTol = 0.2,
    unit = '',
    baseUnit = 'plain',
    checkSign = false,
    principleExplanation,
    directedReference,
    partialHint,
    incorrectHint,
  } = options;

  const parsed = parseStudentNumeric(studentInput, baseUnit);
  if (parsed === null) {
    return {
      verdict: 'incorrect',
      headline: 'Please enter a numerical value to evaluate',
      feedback: `Enter a valid number${unit ? ` (in ${unit})` : ''} based on the live simulation readings, then submit again.`,
      directedReference,
    };
  }

  const tol = Math.max(absTol, Math.abs(expectedValue) * relTol);
  const absDiff = Math.abs(parsed - expectedValue);

  if (absDiff <= tol) {
    return {
      verdict: 'correct',
      headline: 'Accurate calculation verified against live simulation',
      feedback: `Your value matches the simulator reading within tolerance.`,
      principleExplanation,
    };
  }

  // Right magnitude, opposite sign -> partially correct
  if (checkSign && Math.abs(Math.abs(parsed) - Math.abs(expectedValue)) <= tol) {
    return {
      verdict: 'partial',
      headline: 'Right magnitude — check the sign / phase inversion',
      feedback: 'Your numerical magnitude agrees with the simulator, but the polarity sign needs attention.',
      correctPart: 'The magnitude you calculated matches the simulated circuit.',
      missingOrIncorrectPart: 'Check whether the stage inverts (negative sign) or preserves (positive sign) the signal phase.',
      directedReference,
    };
  }

  // Close (within 3x tolerance) -> partially correct
  if (absDiff <= tol * 3) {
    return {
      verdict: 'partial',
      headline: 'Very close — refine your calculation or unit conversion',
      feedback: partialHint,
      correctPart: 'Your estimate is in the right order of magnitude and direction.',
      missingOrIncorrectPart: 'Double-check your reading precision, arithmetic, or unit prefix (Hz vs. kHz vs. MHz) and revise.',
      directedReference,
    };
  }

  return {
    verdict: 'incorrect',
    headline: 'Re-check using the live simulator readings',
    feedback: incorrectHint,
    directedReference,
  };
}

export type TrendChoice = 'increased' | 'decreased' | 'unchanged';

export interface TrendEvalOptions {
  initialValue: number;
  modifiedValue: number;
  /** Relative threshold below which a change is considered effectively unchanged */
  unchangedRelThreshold?: number;
  quantityName: string;
  principleExplanation: string;
  directedReference: string;
  incorrectHint: string;
}

export function determineActualTrend(
  initialValue: number,
  modifiedValue: number,
  unchangedRelThreshold = 0.015
): TrendChoice {
  const denom = Math.max(Math.abs(initialValue), 1e-9);
  const relChange = (modifiedValue - initialValue) / denom;
  if (Math.abs(relChange) <= unchangedRelThreshold) return 'unchanged';
  return modifiedValue > initialValue ? 'increased' : 'decreased';
}

export function evaluateTrendResponse(
  studentChoice: string,
  options: TrendEvalOptions
): GuidedLabEvaluationResult {
  const {
    initialValue,
    modifiedValue,
    unchangedRelThreshold = 0.015,
    quantityName,
    principleExplanation,
    directedReference,
    incorrectHint,
  } = options;

  if (!studentChoice.trim()) {
    return {
      verdict: 'incorrect',
      headline: 'Select an option before submitting',
      feedback: `Compare the initial and modified readings for ${quantityName}, then select how it changed.`,
      directedReference,
    };
  }

  const actualTrend = determineActualTrend(initialValue, modifiedValue, unchangedRelThreshold);
  if (studentChoice === actualTrend) {
    return {
      verdict: 'correct',
      headline: `Correct observation for ${quantityName}`,
      feedback: `Your observation matches the actual captured simulation measurements.`,
      principleExplanation,
    };
  }

  return {
    verdict: 'incorrect',
    headline: `Re-examine the simulated ${quantityName} readings`,
    feedback: incorrectHint,
    directedReference,
  };
}

export interface ConceptRule {
  label: string;
  keywords: string[];
}

export interface ShortAnswerEvalOptions {
  requiredConcepts: ConceptRule[];
  principleExplanation: string;
  directedReference: string;
  incorrectHint: string;
}

/**
 * Deterministic conceptual rubric evaluator for short-answer explanations.
 * Identifies matched vs. missing physical concepts for Correct / Partially Correct / Incorrect.
 */
export function evaluateShortAnswerRubric(
  studentInput: string,
  options: ShortAnswerEvalOptions
): GuidedLabEvaluationResult {
  const normalized = studentInput.trim().toLowerCase();
  const { requiredConcepts, principleExplanation, directedReference, incorrectHint } = options;

  if (normalized.length < 8) {
    return {
      verdict: 'incorrect',
      headline: 'Write a brief explanation in your own words',
      feedback: 'Describe the cause-and-effect relationship you observed in the circuit and frequency response before submitting.',
      directedReference,
    };
  }

  const matched: string[] = [];
  const missing: string[] = [];

  for (const rule of requiredConcepts) {
    const found = rule.keywords.some((kw) => normalized.includes(kw.toLowerCase()));
    if (found) matched.push(rule.label);
    else missing.push(rule.label);
  }

  if (missing.length === 0) {
    return {
      verdict: 'correct',
      headline: 'Strong electrical explanation',
      feedback: `You connected all key physical mechanisms (${matched.join('; ')}).`,
      principleExplanation,
    };
  }

  if (matched.length > 0) {
    return {
      verdict: 'partial',
      headline: 'Good start — add the missing circuit mechanism',
      feedback: 'Part of your physical reasoning is on track, and expanding one more relationship will make your explanation complete.',
      correctPart: `Correctly identified: ${matched.join('; ')}.`,
      missingOrIncorrectPart: `Also explain the role of: ${missing.join('; ')}.`,
      directedReference,
    };
  }

  return {
    verdict: 'incorrect',
    headline: 'Connect your answer to the circuit mechanism',
    feedback: incorrectHint,
    directedReference,
  };
}
