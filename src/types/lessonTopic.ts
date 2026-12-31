export type LessonDiagramId =
  | 'fb-general'
  | 'fb-properties'
  | 'fb-four-topologies'
  | 'fb-series-shunt'
  | 'fb-series-series'
  | 'fb-shunt-shunt'
  | 'fb-shunt-series'
  | 'osc-barkhausen'
  | 'osc-phase-shift'
  | 'osc-wien'
  | 'osc-lc'
  | 'osc-relaxation'
  | 'osc-crystal'
  | 'osc-summary'
  | 'pa-classes'
  | 'pa-class-a'
  | 'pa-d2'
  | 'pa-class-b'
  | 'pa-class-ab'
  | 'pa-class-c'
  | 'pa-bjt'
  | 'pa-mosfet'
  | 'ta-intro'
  | 'ta-single'
  | 'ta-double'
  | 'ta-stagger'
  | 'mv-bistable'
  | 'mv-monostable'
  | 'mv-astable'
  | 'mv-schmitt';

export type LessonLabConfig =
  | { kind: 'feedback'; defaultTopology?: 'series-shunt' | 'series-series' | 'shunt-shunt' | 'shunt-series' }
  | { kind: 'oscillator'; defaultOsc?: 'rc-phase' | 'wien' | 'hartley' | 'colpitts' | 'relaxation' | 'crystal' }
  | { kind: 'power-amp'; defaultMode?: 'class-a-res' | 'class-a-xfmr' | 'class-b' | 'class-c' | 'd2' | 'thermal' }
  | { kind: 'tuned-amp'; defaultMode?: 'single' | 'double' | 'compare' }
  | { kind: 'multivibrator'; defaultMode?: 'astable' | 'monostable' | 'bistable' | 'schmitt' };

export interface LessonSymbol {
  latex: string;
  desc: string;
}

export interface LessonInsight {
  label: string;
  body: string;
}

export interface LessonStep {
  label: string;
  latex: string;
  supportTitle: string;
  supportNote: string;
}

export interface LessonDerivation {
  tabLabel: string;
  stepBanner: string;
  heading: string;
  subtitle: string;
  steps: LessonStep[];
  finalLabel: string;
  finalLatex: string;
  physicalInterpretation: string;
  cards?: { title: string; body: string }[];
}

export interface LessonTableRow {
  cells: string[]; // supports inline $...$ KaTeX markers rendered by InlineLatexText
}

export interface RichTopicLesson {
  id: string;
  unitNumber: 3 | 4 | 5;
  unitTitle: string;
  groupTitle: string;
  title: string;
  summary: string;
  analogyHeading: string;
  analogyParagraphs: string[];
  symbols: LessonSymbol[];
  symbolNote?: string;
  section1Heading: string;
  section1Subtitle: string;
  diagramId: LessonDiagramId;
  insights: [LessonInsight, LessonInsight, LessonInsight];
  section2Heading: string;
  section2Subtitle: string;
  derivations: [
    LessonDerivation,
    LessonDerivation,
    LessonDerivation,
    LessonDerivation,
  ];
  labHeading: string;
  lab: LessonLabConfig;
  tableHeading: string;
  tableSubtitle: string;
  tableHeaders: string[];
  tableRows: LessonTableRow[];
  takeaways?: { tag: string; title: string; body: string }[];
}
