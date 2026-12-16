/**
 * Reusable Selective Interactive Guided Learning Laboratory — Core Types
 *
 * Designed so any topic or subtopic in the ECA platform can independently be
 * configured as either:
 *   - Guided Laboratory Enabled  (enabled: true  + topic-specific experiment config)
 *   - Existing Simulation / Normal Learning (enabled: false — untouched default)
 */

export type GuidedLabStageId =
  | 'introduction'
  | 'objectives'
  | 'initial-readings'
  | 'adjust-parameter'
  | 'observe'
  | 'record'
  | 'questions'
  | 'feedback'
  | 'knowledge-check'
  | 'conclusion';

export interface GuidedLabStageMeta {
  id: GuidedLabStageId;
  order: number;
  title: string;
  shortTitle: string;
}

export const GUIDED_LAB_STAGES: GuidedLabStageMeta[] = [
  { id: 'introduction', order: 1, title: 'Experiment Introduction', shortTitle: 'Intro' },
  { id: 'objectives', order: 2, title: 'Learning Objectives', shortTitle: 'Objectives' },
  { id: 'initial-readings', order: 3, title: 'Initial Readings', shortTitle: 'Initial' },
  { id: 'adjust-parameter', order: 4, title: 'Guided Parameter Adjustment', shortTitle: 'Adjust' },
  { id: 'observe', order: 5, title: 'Observe Updated Simulation', shortTitle: 'Observe' },
  { id: 'record', order: 6, title: 'Enter Student Observations', shortTitle: 'Record' },
  { id: 'questions', order: 7, title: 'Answer Conceptual Questions', shortTitle: 'Questions' },
  { id: 'feedback', order: 8, title: 'Receive Corrective Feedback', shortTitle: 'Feedback' },
  { id: 'knowledge-check', order: 9, title: 'Knowledge Check', shortTitle: 'Check' },
  { id: 'conclusion', order: 10, title: 'Experiment Conclusion & Record', shortTitle: 'Conclusion' },
];

export type GuidedLabValue = number | string | boolean;
export type GuidedLabReadingsMap = Record<string, GuidedLabValue>;
export type GuidedLabParamsMap = Record<string, GuidedLabValue>;

export interface GuidedLabReadingSpec {
  key: string;
  label: string;
  symbol?: string;
  unit?: string;
  /** Optional custom formatter (e.g., Hz / kHz / MHz formatting) */
  format?: (value: GuidedLabValue) => string;
}

export interface GuidedLabSimContext {
  initialReadings: GuidedLabReadingsMap | null;
  modifiedReadings: GuidedLabReadingsMap | null;
  currentReadings: GuidedLabReadingsMap;
  initialParams: GuidedLabParamsMap | null;
  modifiedParams: GuidedLabParamsMap | null;
  currentParams: GuidedLabParamsMap;
}

export interface GuidedLabConditionCheck {
  satisfied: boolean;
  message: string;
}

export interface GuidedLabOperationStep {
  id: string;
  stepNumber: number;
  title: string;
  controlToUse: string;
  parameterToChange: string;
  targetValueOrRange: string;
  keepConstant: string[];
  whatToObserve: string[];
  comparisonToMake: string;
  verifyLiveState?: (ctx: GuidedLabSimContext) => GuidedLabConditionCheck;
}

export interface GuidedLabObservationRowSpec {
  id: string;
  quantityLabel: string;
  symbol?: string;
  unit?: string;
  readingKey: string;
  /** Optional deterministic tolerance when validating student-entered observation */
  relTol?: number;
  absTol?: number;
}

export type GuidedLabQuestionType = 'mcq' | 'numeric' | 'short-answer';

export type GuidedLabVerdict = 'correct' | 'partial' | 'incorrect';

export interface GuidedLabEvaluationResult {
  verdict: GuidedLabVerdict;
  headline: string;
  feedback: string;
  /** Shown on partial answers to acknowledge what the student got right */
  correctPart?: string;
  /** Shown on partial answers to explain what is missing or inaccurate */
  missingOrIncorrectPart?: string;
  /** Shown on correct answers to reinforce the electrical principle */
  principleExplanation?: string;
  /** Points student to exact circuit part, graph region, equation, or reading */
  directedReference?: string;
}

export interface GuidedLabProgressiveHints {
  level1Conceptual: string;
  level2Guided: string;
  level3Detailed: string;
  level4WorkedExample: string;
}

export interface GuidedLabQuestion {
  id: string;
  type: GuidedLabQuestionType;
  prompt: string;
  /** Optional formula badge displayed neatly alongside the prompt */
  relatedFormula?: string;
  /** MCQ choices (never pre-selected) */
  options?: Array<{ value: string; label: string }>;
  /** Numeric input unit & placeholder */
  unit?: string;
  placeholder?: string;
  /** Deterministic evaluation grounded in actual simulation readings */
  evaluate: (studentInput: string, ctx: GuidedLabSimContext) => GuidedLabEvaluationResult;
  /** 4-level progressive support generated dynamically from actual readings */
  getHints: (ctx: GuidedLabSimContext) => GuidedLabProgressiveHints;
}

export interface GuidedLabEquationRef {
  label: string;
  formula: string;
  note?: string;
}

export interface GuidedLabExperimentConfig {
  id: string;
  topicId: string;
  title: string;
  aim: string;
  introduction: string;
  learningObjectives: string[];
  circuitAndEquipment: {
    summary: string;
    circuitDiagramTitle: string;
    componentsAndInstruments: string[];
  };
  initialConditions: {
    instructions: string;
    targetParameterNotes: Array<{ parameter: string; target: string }>;
    verifyInitialState?: (ctx: GuidedLabSimContext) => GuidedLabConditionCheck;
  };
  readingSpecs: GuidedLabReadingSpec[];
  operatingSteps: GuidedLabOperationStep[];
  observationTableRows: GuidedLabObservationRowSpec[];
  observationQuestions: GuidedLabQuestion[];
  knowledgeCheckQuestions: GuidedLabQuestion[];
  relevantEquations: GuidedLabEquationRef[];
  generateResultSummary: (ctx: GuidedLabSimContext) => string;
  conclusionPoints: string[];
}

export interface GuidedLabActivationEntry {
  topicId: string;
  topicTitle: string;
  /**
   * Selective activation flag:
   * - false (default): Existing simulation / normal learning view untouched.
   * - true: Activates the split Guided Learning Laboratory for this topic only.
   */
  enabled: boolean;
  experimentId?: string;
}

export interface StudentQuestionAttempt {
  questionId: string;
  attemptsCount: number;
  /** Preserved verbatim from the student's very first submission */
  originalResponse: string;
  originalVerdict: GuidedLabVerdict;
  /** Updated whenever the student revises and resubmits */
  latestResponse: string;
  latestVerdict: GuidedLabVerdict;
  latestEvaluation: GuidedLabEvaluationResult;
  /** Highest hint level opened (0 = none, 1..4) */
  hintLevelRevealed: 0 | 1 | 2 | 3 | 4;
}

export interface StudentObservationEntry {
  rowId: string;
  initialEntered: string;
  modifiedEntered: string;
  studentNote: string;
}
