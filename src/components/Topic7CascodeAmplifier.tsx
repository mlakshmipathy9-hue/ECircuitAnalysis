import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  XCircle,
  Zap,
} from 'lucide-react';
import { MathFormula, RichMathText, renderSvgNotation } from './MathFormula';

interface Topic7CascodeAmplifierProps {
  onAskTutor: (prompt: string) => void;
}

type CascodeBlockId = 'q1' | 'q2' | 'cb' | 'bias';
type CascodeDerivStep = 1 | 2 | 3 | 4;

interface BlockSpec {
  id: CascodeBlockId;
  tabLabel: string;
  title: string;
  dcRole: string[];
  acRole: string[];
  keyEquation: string;
}

const CASCODE_BLOCKS: BlockSpec[] = [
  {
    id: 'q1',
    tabLabel: 'Q1 · CE Input',
    title: 'Bottom Transistor Q1 (Common-Emitter Stage)',
    dcRole: [
      'Sets the shared DC bias current `IC1 ≈ IC2` together with `RE` and the lower divider (`R2, R3`).',
      'Operates in the forward-active region with a modest `VCE1` (~`2–3 V`).',
    ],
    acRole: [
      'Receives `vi` at its base and converts it into collector AC current `ic1 = gm1 · vπ1`.',
      'Loaded by `Q2`’s tiny emitter input resistance `re2 = 1/gm2`, clamping `Av1 ≈ −1` and killing the Miller Effect.',
    ],
    keyEquation: 'Av1 = −gm1 · re2 ≈ −1   |   CM,in(Cascode) ≈ 2 · Cµ1',
  },
  {
    id: 'q2',
    tabLabel: 'Q2 · CB Output',
    title: 'Top Transistor Q2 (Common-Base Stage)',
    dcRole: [
      'Stacked directly above `Q1`, carrying the same DC current (`IE2 ≈ IC1 ≈ IC2`).',
      'Divides total supply voltage `VCC` with `Q1` and `RC` (`VCC = VRC + VCE2 + VCE1 + VRE`).',
    ],
    acRole: [
      'Acts as a current buffer (`Ai2 = α2 ≈ 1`) passing `ic1` straight up to `RC ∥ RL` without phase inversion.',
      'Shields `Q1` from large output voltage swings and multiplies transistor output resistance to `β2 · ro2`.',
    ],
    keyEquation: "Av2 = +gm2 · (RC ∥ RL)   |   Ro(Cascode) ≈ RC ∥ (β2 · ro2)",
  },
  {
    id: 'cb',
    tabLabel: 'CB · Base Bypass',
    title: 'Base Bypass Capacitor CB (Why Q2 Is Common-Base)',
    dcRole: [
      'Acts as a DC open circuit so the resistor divider (`R1, R2, R3`) holds `VB2` at a steady DC voltage.',
      'Prevents `VB2` from shorting to DC ground.',
    ],
    acRole: [
      'Acts as an AC short circuit at midband and high frequencies, locking `Q2`’s base to AC ground (`vb2 = 0`).',
      'Without `CB`, `Q2` is no longer a true Common-Base stage and the Miller isolation breaks down.',
    ],
    keyEquation: 'vb2 = 0 V (AC Ground)   ⇒   Q2 operates in Common-Base mode',
  },
  {
    id: 'bias',
    tabLabel: 'R1–R3 · Bias Chain',
    title: '3-Resistor Voltage Divider (R1, R2, R3) & Emitter Stabilization',
    dcRole: [
      'Sets two stacked DC base voltages (`VB2 > VB1`) from a single `+VCC` rail so both `Q1` and `Q2` stay in active mode.',
      'Emitter resistor `RE` provides DC thermal stability (`IE ≈ (VB1 − 0.7) / RE`).',
    ],
    acRole: [
      '`CE` bypasses `RE` to AC ground so `Q1` achieves full transconductance `gm1`.',
      '`R2 ∥ R3` appears in parallel with `rπ1` at the input: `Ri(Cascode) = R2 ∥ R3 ∥ rπ1`.',
    ],
    keyEquation: 'Ri(Cascode) = R2 ∥ R3 ∥ rπ1   (Same as single CE stage)',
  },
];

interface DerivStepInfo {
  step: CascodeDerivStep;
  shortTitle: string;
  heading: string;
  bullets: string[];
}

const CASCODE_DERIV_STEPS: DerivStepInfo[] = [
  {
    step: 1,
    shortTitle: '1. Full Circuit',
    heading: 'Start With the Stacked CE–CB BJT Cascode Circuit',
    bullets: [
      '`Q1` (bottom) is wired in **Common-Emitter (CE)** mode; `Q2` (top) is stacked directly on `Q1`’s collector in **Common-Base (CB)** mode.',
      'Both transistors share the same DC bias current (`IC1 ≈ IC2`), so `gm1 ≈ gm2 = gm` and `re2 = 1/gm`.',
      'Four capacitors (`CC1, CC2, CE, CB`) separate DC biasing from the AC signal path.',
    ],
  },
  {
    step: 2,
    shortTitle: '2. Short Caps & +VCC',
    heading: 'Apply Midband AC Rules (Short All Capacitors & Ground +VCC)',
    bullets: [
      'Set `+VCC = 0` (AC ground) and replace `CC1, CC2, CE, CB` with AC short circuits.',
      'Because `CB` is shorted, **`Q2`’s base (`B2`) connects straight to AC ground (`vb2 = 0`)**—locking `Q2` into Common-Base mode.',
      'Because `CE` is shorted, `Q1`’s emitter (`E1`) connects straight to AC ground, while `RC` folds down in parallel with `RL` (`R\'L = RC ∥ RL`).',
    ],
  },
  {
    step: 3,
    shortTitle: '3. Hybrid-π + T-Model',
    heading: 'Replace Q1 With Hybrid-π and Q2 With Common-Base T-Model',
    bullets: [
      'Use **Hybrid-π** for `Q1` (CE): input resistance `rπ1` and collector current source `gm1 · vπ1`.',
      'Use the **T-Model** for `Q2` (CB): looking into `Q2`’s emitter (`E2`) with `B2` grounded gives a tiny input resistance **`re2 = 1/gm2`**!',
      'This makes the cascode trick visually obvious: `Q1`’s collector feeds straight into `re2`, so `ie2 = ic1 = gm1 · vπ1`.',
    ],
  },
  {
    step: 4,
    shortTitle: '4. Final AC Model & Equations',
    heading: 'Extract Stage Gains, Miller Capacitance, and Output Resistance',
    bullets: [
      'Stage 1 (`Q1` CE) drives load `re2 = 1/gm2`, so its voltage gain clamps to **`Av1 ≈ −1`**—preventing Miller multiplication of `Cµ1`.',
      'Stage 2 (`Q2` CB) passes current `α2 · ie2 ≈ gm1 · vπ1` into `R\'L = RC ∥ RL`, producing the full voltage gain **`Av(Cascode) = −gm1 · R\'L`**.',
      'All key symbolic equations derived directly from this final model are listed below.',
    ],
  },
];

interface ConceptCheckQ {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}

const TOPIC7_QUESTIONS: ConceptCheckQ[] = [
  {
    id: 'q1-topology',
    prompt:
      'Which two BJT configurations are combined to form a Cascode amplifier, and what is the role of capacitor `CB` on `Q2`’s base?',
    options: [
      { id: 'a', label: 'Common-Collector (`Q1`) driving Common-Emitter (`Q2`); `CB` couples the output.' },
      {
        id: 'b',
        label: 'Common-Emitter (`Q1`) driving Common-Base (`Q2`); `CB` holds `Q2`’s base at AC ground (`vb2 = 0`).',
      },
      { id: 'c', label: 'Two Common-Base stages in series; `CB` increases DC collector current.' },
      { id: 'd', label: 'Common-Base (`Q1`) driving Common-Collector (`Q2`); `CB` blocks AC signals.' },
    ],
    correctId: 'b',
    explanation:
      'A BJT Cascode stacks a **Common-Emitter input stage (`Q1`)** directly under a **Common-Base output stage (`Q2`)**. Capacitor `CB` acts as an AC short to ground so `Q2`’s base stays fixed at `0 V` AC while maintaining its DC bias voltage `VB2`.',
  },
  {
    id: 'q2-av1-unity',
    prompt:
      'Why is the voltage gain of the bottom CE transistor `Q1` approximately `Av1 ≈ −1` in a Cascode amplifier?',
    options: [
      { id: 'a', label: '`Q1` is biased in cutoff so it cannot amplify voltage.' },
      { id: 'b', label: 'Emitter resistor `RE` is left unbypassed.' },
      {
        id: 'c',
        label: '`Q1`’s collector is loaded by `Q2`’s small CB input resistance `re2 = 1/gm2`, giving `Av1 = −gm1 · re2 = −gm1 / gm2 ≈ −1`.',
      },
      { id: 'd', label: 'Collector resistor `RC` is shorted out at midband.' },
    ],
    correctId: 'c',
    explanation:
      'Because `Q1` and `Q2` share the same DC bias current (`IC1 ≈ IC2`), `gm1 ≈ gm2`. Looking into `Q2`’s emitter presents `re2 = 1/gm2` to `Q1`’s collector, clamping `Av1 = −gm1 · (1/gm2) ≈ −1`.',
  },
  {
    id: 'q3-miller-bandwidth',
    prompt:
      'How does clamping `Q1`’s gain to `Av1 ≈ −1` dramatically improve the upper cutoff frequency `fH` compared to a single CE amplifier with the same overall gain `|Av| = 100`?',
    options: [
      {
        id: 'a',
        label: 'Input Miller capacitance drops from `Cµ(1 + 100) = 101 · Cµ` down to `Cµ(1 + 1) = 2 · Cµ`, greatly reducing the input RC time constant.',
      },
      { id: 'b', label: 'It physically removes `Cµ` from inside the silicon transistor.' },
      { id: 'c', label: 'It cuts the overall midband voltage gain `|Av|` by a factor of 100.' },
      { id: 'd', label: 'It doubles `rπ1` and halves `gm1`.' },
    ],
    correctId: 'a',
    explanation:
      'By Miller’s theorem, `CM,in = Cµ(1 − Av1)`. In a single CE stage with `Av = −100`, `CM,in = 101·Cµ`. In a Cascode, `Av1 ≈ −1` drops `CM,in` to just `2·Cµ`—extending `fH` dramatically while preserving the full overall gain `Av(Cascode) = −gm · R\'L`!',
  },
  {
    id: 'q4-tradeoff',
    prompt:
      'What is the main DC design trade-off of stacking two transistors (`Q1` and `Q2`) vertically in a Cascode amplifier?',
    options: [
      { id: 'a', label: 'Zero voltage gain at midband frequencies.' },
      { id: 'b', label: 'Very low output resistance compared to a single CE stage.' },
      {
        id: 'c',
        label: 'Reduced output voltage swing / higher minimum supply voltage `VCC` needed to keep both `Q1` and `Q2` in the active region.',
      },
      { id: 'd', label: 'Inability to invert the input signal phase.' },
    ],
    correctId: 'c',
    explanation:
      'Because `Q1`, `Q2`, `RC`, and `RE` are stacked in series between `+VCC` and ground, two collector-emitter drops (`VCE1 + VCE2`) consume DC voltage headroom, leaving slightly less peak-to-peak output swing than a single CE stage on the same supply.',
  },
];

/* ============================================================================
 * STEP 01: FULL-WIDTH PROJECTOR-CLEAR CASCODE SCHEMATIC WITH LIVE HIGHLIGHT
 * ==========================================================================*/
const CascodeSchematicSvg: React.FC<{ activeBlock: CascodeBlockId }> = ({
  activeBlock,
}) => {
  const isQ1 = activeBlock === 'q1';
  const isQ2 = activeBlock === 'q2';
  const isCb = activeBlock === 'cb';
  const isBias = activeBlock === 'bias';

  return (
    <svg
      viewBox="0 0 820 336"
      className="w-full h-auto block"
      role="img"
      aria-label="BJT Cascode amplifier schematic showing bottom Common-Emitter transistor Q1 stacked under top Common-Base transistor Q2 with base bypass capacitor CB and three-resistor bias network"
    >
      {/* Interactive Highlight Zones */}
      {isBias && (
        <rect
          x="182"
          y="36"
          width="118"
          height="268"
          rx="12"
          fill="#eef2ff"
          stroke="#4f46e5"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {isCb && (
        <rect
          x="292"
          y="108"
          width="126"
          height="196"
          rx="12"
          fill="#ecfeff"
          stroke="#0284c7"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {isQ2 && (
        <rect
          x="432"
          y="36"
          width="190"
          height="132"
          rx="12"
          fill="#ecfdf5"
          stroke="#059669"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {isQ1 && (
        <rect
          x="432"
          y="174"
          width="190"
          height="130"
          rx="12"
          fill="#fef2f2"
          stroke="#e11d48"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}

      {/* Top +VCC Rail */}
      <line x1="210" y1="24" x2="620" y2="24" stroke="#b91c1c" strokeWidth="3" />
      <text
        x="632"
        y="29"
        fill="#b91c1c"
        fontSize="14"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        +{renderSvgNotation('VCC', 14)}
      </text>

      {/* Bottom GND Rail */}
      <line x1="44" y1="312" x2="770" y2="312" stroke="#0f172a" strokeWidth="2.8" />
      <text
        x="778"
        y="317"
        fill="#334155"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        GND
      </text>

      {/* AC Input Source vi + CC1 */}
      <circle cx="64" cy="218" r="18" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
      <path
        d="M 54 218 Q 59 209 64 218 T 74 218"
        fill="none"
        stroke="#4f46e5"
        strokeWidth="2.2"
      />
      <line x1="64" y1="236" x2="64" y2="312" stroke="#334155" strokeWidth="2.2" />
      <text
        x="64"
        y="192"
        textAnchor="middle"
        fill="#4f46e5"
        fontSize="13.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('vi', 13.5)}
      </text>
      <line x1="82" y1="218" x2="128" y2="218" stroke="#4f46e5" strokeWidth="2.4" />
      {/* CC1 plates */}
      <line x1="128" y1="202" x2="128" y2="234" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="140" y1="202" x2="140" y2="234" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="140" y1="218" x2="244" y2="218" stroke="#4f46e5" strokeWidth="2.4" />
      <text
        x="134"
        y="194"
        textAnchor="middle"
        fill="#0369a1"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('CC1', 12.5)}
      </text>

      {/* 3-Resistor Voltage Divider Chain: R1, R2, R3 at x=244 */}
      <line x1="244" y1="24" x2="244" y2="54" stroke="#0f172a" strokeWidth="2.2" />
      <rect
        x="234"
        y="54"
        width="20"
        height="44"
        rx="3"
        fill="#ffffff"
        stroke={isBias ? '#4f46e5' : '#0f172a'}
        strokeWidth="2.2"
      />
      <text
        x="224"
        y="81"
        textAnchor="end"
        fill={isBias ? '#4338ca' : '#0f172a'}
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('R1', 13)}
      </text>

      <line x1="244" y1="98" x2="244" y2="148" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="244" cy="126" r="4.5" fill="#0284c7" />
      <text
        x="232"
        y="130"
        textAnchor="end"
        fill="#0369a1"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('VB2', 12)}
      </text>

      <rect
        x="234"
        y="148"
        width="20"
        height="44"
        rx="3"
        fill="#ffffff"
        stroke={isBias ? '#4f46e5' : '#0f172a'}
        strokeWidth="2.2"
      />
      <text
        x="224"
        y="175"
        textAnchor="end"
        fill={isBias ? '#4338ca' : '#0f172a'}
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('R2', 13)}
      </text>

      <line x1="244" y1="192" x2="244" y2="244" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="244" cy="218" r="4.5" fill="#4f46e5" />
      <text
        x="232"
        y="212"
        textAnchor="end"
        fill="#4338ca"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('VB1', 12)}
      </text>

      <rect
        x="234"
        y="244"
        width="20"
        height="42"
        rx="3"
        fill="#ffffff"
        stroke={isBias ? '#4f46e5' : '#0f172a'}
        strokeWidth="2.2"
      />
      <text
        x="224"
        y="270"
        textAnchor="end"
        fill={isBias ? '#4338ca' : '#0f172a'}
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('R3', 13)}
      </text>
      <line x1="244" y1="286" x2="244" y2="312" stroke="#0f172a" strokeWidth="2.2" />

      {/* Base Connections: VB2 -> Q2 Base (with CB to GND) and VB1 -> Q1 Base */}
      <line x1="244" y1="126" x2="466" y2="126" stroke="#0284c7" strokeWidth="2.4" />
      <circle cx="348" cy="126" r="4" fill="#0284c7" />
      {/* Base Bypass Capacitor CB */}
      <line x1="348" y1="126" x2="348" y2="232" stroke="#0284c7" strokeWidth="2.4" />
      <line x1="330" y1="232" x2="366" y2="232" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="330" y1="244" x2="366" y2="244" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="348" y1="244" x2="348" y2="312" stroke="#0284c7" strokeWidth="2.4" />
      <text
        x="374"
        y="236"
        fill="#0369a1"
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('CB', 13)}
      </text>
      <text
        x="374"
        y="253"
        fill="#0369a1"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        (AC GND)
      </text>

      {/* VB1 -> Q1 Base */}
      <line x1="244" y1="218" x2="466" y2="218" stroke="#4f46e5" strokeWidth="2.4" />

      {/* STACKED COLLECTOR-EMITTER COLUMN AT x=512 */}
      {/* RC */}
      <line x1="512" y1="24" x2="512" y2="44" stroke="#0f172a" strokeWidth="2.4" />
      <rect
        x="502"
        y="44"
        width="20"
        height="42"
        rx="3"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2.2"
      />
      <text
        x="530"
        y="70"
        fill="#0f172a"
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('RC', 13)}
      </text>
      <line x1="512" y1="86" x2="512" y2="106" stroke="#0f172a" strokeWidth="2.4" />
      <circle cx="512" cy="96" r="4.5" fill="#059669" />

      {/* TOP TRANSISTOR Q2 (Common-Base) */}
      <circle
        cx="488"
        cy="126"
        r="24"
        fill="#ffffff"
        stroke={isQ2 ? '#059669' : '#0f172a'}
        strokeWidth={isQ2 ? '2.8' : '2.2'}
      />
      <line x1="476" y1="112" x2="476" y2="140" stroke="#0f172a" strokeWidth="3.2" />
      <line x1="464" y1="126" x2="476" y2="126" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="476" y1="119" x2="512" y2="106" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="476" y1="133" x2="512" y2="146" stroke="#0f172a" strokeWidth="2.2" />
      {/* NPN Emitter Arrow on Q2 */}
      <polygon points="502,139 510,145 499,146" fill="#0f172a" />
      <text
        x="536"
        y="124"
        fill="#047857"
        fontSize="13.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('Q2', 13.5)} (CB)
      </text>
      <text
        x="536"
        y="141"
        fill="#047857"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        Top Stage
      </text>

      {/* DIRECT INTER-STAGE LINK: C1 = E2 (Low-Impedance Node) */}
      <line x1="512" y1="146" x2="512" y2="198" stroke="#d97706" strokeWidth="3.2" />
      <circle cx="512" cy="172" r="4.5" fill="#d97706" />
      <text
        x="524"
        y="176"
        fill="#b45309"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        Node X ({renderSvgNotation('C1 = E2', 11.5)})
      </text>

      {/* BOTTOM TRANSISTOR Q1 (Common-Emitter) */}
      <circle
        cx="488"
        cy="218"
        r="24"
        fill="#ffffff"
        stroke={isQ1 ? '#e11d48' : '#0f172a'}
        strokeWidth={isQ1 ? '2.8' : '2.2'}
      />
      <line x1="476" y1="204" x2="476" y2="232" stroke="#0f172a" strokeWidth="3.2" />
      <line x1="464" y1="218" x2="476" y2="218" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="476" y1="211" x2="512" y2="198" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="476" y1="225" x2="512" y2="238" stroke="#0f172a" strokeWidth="2.2" />
      {/* NPN Emitter Arrow on Q1 */}
      <polygon points="502,231 510,237 499,238" fill="#0f172a" />
      <text
        x="536"
        y="216"
        fill="#be123c"
        fontSize="13.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('Q1', 13.5)} (CE)
      </text>
      <text
        x="536"
        y="233"
        fill="#be123c"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        Bottom Stage
      </text>

      {/* RE || CE below Q1 */}
      <line x1="512" y1="238" x2="512" y2="254" stroke="#0f172a" strokeWidth="2.2" />
      <rect
        x="502"
        y="254"
        width="20"
        height="36"
        rx="3"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2.2"
      />
      <text
        x="494"
        y="277"
        textAnchor="end"
        fill="#0f172a"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('RE', 12.5)}
      </text>
      <line x1="512" y1="290" x2="512" y2="312" stroke="#0f172a" strokeWidth="2.2" />

      {/* CE bypass */}
      <circle cx="512" cy="246" r="3.5" fill="#059669" />
      <line x1="512" y1="246" x2="574" y2="246" stroke="#059669" strokeWidth="2.2" />
      <line x1="574" y1="246" x2="574" y2="268" stroke="#059669" strokeWidth="2.2" />
      <line x1="558" y1="268" x2="590" y2="268" stroke="#059669" strokeWidth="3.2" />
      <line x1="558" y1="278" x2="590" y2="278" stroke="#059669" strokeWidth="3.2" />
      <line x1="574" y1="278" x2="574" y2="312" stroke="#059669" strokeWidth="2.2" />
      <text
        x="598"
        y="277"
        fill="#047857"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('CE', 12.5)}
      </text>

      {/* Output CC2 -> RL -> vo */}
      <line x1="512" y1="96" x2="646" y2="96" stroke="#059669" strokeWidth="2.4" />
      <line x1="646" y1="80" x2="646" y2="112" stroke="#0284c7" strokeWidth="3.2" />
      <line x1="658" y1="80" x2="658" y2="112" stroke="#0284c7" strokeWidth="3.2" />
      <text
        x="652"
        y="72"
        textAnchor="middle"
        fill="#0369a1"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('CC2', 12.5)}
      </text>
      <line x1="658" y1="96" x2="730" y2="96" stroke="#059669" strokeWidth="2.4" />
      <circle cx="716" cy="96" r="4.5" fill="#059669" />
      <line x1="716" y1="96" x2="716" y2="156" stroke="#0f172a" strokeWidth="2.2" />
      <rect
        x="706"
        y="156"
        width="20"
        height="50"
        rx="3"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2.2"
      />
      <text
        x="734"
        y="186"
        fill="#0f172a"
        fontSize="13"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('RL', 13)}
      </text>
      <line x1="716" y1="206" x2="716" y2="312" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="736" cy="96" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
      <text
        x="752"
        y="101"
        fill="#047857"
        fontSize="14.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('vo', 14.5)}
      </text>

      {/* Shared DC Current Arrow Callout */}
      <text
        x="62"
        y="62"
        fill="#475569"
        fontSize="11.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        Same DC Bias Current:
      </text>
      <text
        x="62"
        y="80"
        fill="#0f172a"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('IC1 ≈ IC2  ⇒  gm1 ≈ gm2', 12.5)}
      </text>
    </svg>
  );
};

/* ============================================================================
 * STEP 02: 4-STEP VISUAL AC EQUIVALENT DERIVATION DIAGRAM (PROJECTOR-CLEAR)
 * ==========================================================================*/
const CascodeAcDerivationDiagram: React.FC<{ step: CascodeDerivStep }> = ({ step }) => {
  if (step === 1) {
    return (
      <svg
        viewBox="0 0 820 270"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 1: Full BJT Cascode circuit showing CE transistor Q1 stacked under CB transistor Q2"
      >
        {/* +VCC Rail */}
        <line x1="170" y1="22" x2="570" y2="22" stroke="#b91c1c" strokeWidth="3" />
        <text x="582" y="27" fill="#b91c1c" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('VCC', 13.5)} (DC)
        </text>
        {/* GND */}
        <line x1="40" y1="248" x2="770" y2="248" stroke="#0f172a" strokeWidth="2.8" />

        {/* vi + CC1 */}
        <circle cx="72" cy="176" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="72" y="181" textAnchor="middle" fill="#4f46e5" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 12.5)}
        </text>
        <line x1="72" y1="191" x2="72" y2="248" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="87" y1="176" x2="132" y2="176" stroke="#4f46e5" strokeWidth="2.4" />
        <line x1="132" y1="162" x2="132" y2="190" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="143" y1="162" x2="143" y2="190" stroke="#0284c7" strokeWidth="3.2" />
        <text x="137" y="154" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1', 12)}
        </text>
        <line x1="143" y1="176" x2="430" y2="176" stroke="#4f46e5" strokeWidth="2.4" />

        {/* Divider R1, R2, R3 */}
        <line x1="210" y1="22" x2="210" y2="248" stroke="#334155" strokeWidth="2" />
        <rect x="201" y="42" width="18" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="193" y="63" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R1', 12)}
        </text>
        <rect x="201" y="122" width="18" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="193" y="143" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2', 12)}
        </text>
        <rect x="201" y="198" width="18" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="193" y="219" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R3', 12)}
        </text>

        {/* VB2 -> Q2 Base + CB */}
        <line x1="210" y1="98" x2="430" y2="98" stroke="#0284c7" strokeWidth="2.4" />
        <circle cx="316" cy="98" r="4" fill="#0284c7" />
        <line x1="316" y1="98" x2="316" y2="196" stroke="#0284c7" strokeWidth="2.4" />
        <line x1="300" y1="196" x2="332" y2="196" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="300" y1="206" x2="332" y2="206" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="316" y1="206" x2="316" y2="248" stroke="#0284c7" strokeWidth="2.4" />
        <text x="340" y="206" fill="#0369a1" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CB', 12.5)}
        </text>

        {/* RC -> Q2 -> Q1 -> RE || CE */}
        <line x1="468" y1="22" x2="468" y2="36" stroke="#0f172a" strokeWidth="2.4" />
        <rect x="459" y="36" width="18" height="30" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="484" y="56" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC', 12.5)}
        </text>
        <line x1="468" y1="66" x2="468" y2="82" stroke="#0f172a" strokeWidth="2.4" />

        {/* Q2 */}
        <circle cx="448" cy="98" r="19" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
        <line x1="438" y1="86" x2="438" y2="110" stroke="#0f172a" strokeWidth="2.8" />
        <line x1="438" y1="92" x2="468" y2="82" stroke="#0f172a" strokeWidth="2" />
        <line x1="438" y1="104" x2="468" y2="114" stroke="#0f172a" strokeWidth="2" />
        <text x="488" y="102" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 13)} (CB)
        </text>

        {/* Stacked C1-E2 wire */}
        <line x1="468" y1="114" x2="468" y2="160" stroke="#d97706" strokeWidth="3" />

        {/* Q1 */}
        <circle cx="448" cy="176" r="19" fill="#fef2f2" stroke="#e11d48" strokeWidth="2.4" />
        <line x1="438" y1="164" x2="438" y2="188" stroke="#0f172a" strokeWidth="2.8" />
        <line x1="438" y1="170" x2="468" y2="160" stroke="#0f172a" strokeWidth="2" />
        <line x1="438" y1="182" x2="468" y2="192" stroke="#0f172a" strokeWidth="2" />
        <text x="488" y="180" fill="#be123c" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 13)} (CE)
        </text>

        {/* RE || CE */}
        <line x1="468" y1="192" x2="468" y2="206" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="459" y="206" width="18" height="28" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <line x1="468" y1="234" x2="468" y2="248" stroke="#0f172a" strokeWidth="2.2" />
        <text x="452" y="224" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 12)}
        </text>
        <line x1="468" y1="198" x2="528" y2="198" stroke="#059669" strokeWidth="2.2" />
        <line x1="528" y1="198" x2="528" y2="216" stroke="#059669" strokeWidth="2.2" />
        <line x1="514" y1="216" x2="542" y2="216" stroke="#059669" strokeWidth="3" />
        <line x1="514" y1="226" x2="542" y2="226" stroke="#059669" strokeWidth="3" />
        <line x1="528" y1="226" x2="528" y2="248" stroke="#059669" strokeWidth="2.2" />
        <text x="548" y="226" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CE', 12)}
        </text>

        {/* Output CC2 -> RL -> vo */}
        <line x1="468" y1="74" x2="612" y2="74" stroke="#059669" strokeWidth="2.4" />
        <line x1="612" y1="60" x2="612" y2="88" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="623" y1="60" x2="623" y2="88" stroke="#0284c7" strokeWidth="3.2" />
        <text x="617" y="52" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2', 12)}
        </text>
        <line x1="623" y1="74" x2="722" y2="74" stroke="#059669" strokeWidth="2.4" />
        <line x1="696" y1="74" x2="696" y2="128" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="687" y="128" width="18" height="44" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="714" y="155" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 12.5)}
        </text>
        <line x1="696" y1="172" x2="696" y2="248" stroke="#0f172a" strokeWidth="2.2" />
        <text x="734" y="79" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 14)}
        </text>
      </svg>
    );
  }

  if (step === 2) {
    return (
      <svg
        viewBox="0 0 820 270"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 2: Midband AC reduction where all capacitors become AC shorts and +VCC connects to AC ground"
      >
        {/* Top Banner */}
        <rect x="18" y="10" width="784" height="28" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.5" />
        <text x="410" y="29" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC RULES:  {renderSvgNotation('CC1, CC2, CE, CB = SHORT', 12.5)}   |   +{renderSvgNotation('VCC', 12.5)} = AC GND   ⇒   {renderSvgNotation('vb2 = 0', 12.5)} &amp; {renderSvgNotation('ve1 = 0', 12.5)}
        </text>

        {/* Bottom AC Ground Rail */}
        <line x1="40" y1="242" x2="778" y2="242" stroke="#0f172a" strokeWidth="3" />
        <text x="742" y="261" textAnchor="end" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC GROUND (0 V)
        </text>

        {/* Input vi -> R2 || R3 -> Q1 Base */}
        <circle cx="72" cy="144" r="18" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="72" y="149" textAnchor="middle" fill="#4f46e5" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 13.5)}
        </text>
        <line x1="72" y1="162" x2="72" y2="242" stroke="#0f172a" strokeWidth="2.4" />
        <line x1="90" y1="144" x2="294" y2="144" stroke="#4f46e5" strokeWidth="2.8" />
        <text x="148" y="135" textAnchor="middle" fill="#0284c7" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1', 11)} SHORT
        </text>

        {/* R2 || R3 to AC GND (since VB2 is shorted to AC GND via CB!) */}
        <circle cx="206" cy="144" r="4.5" fill="#0f172a" />
        <line x1="206" y1="144" x2="206" y2="170" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="176" y="170" width="60" height="44" rx="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
        <text x="206" y="197" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2 ∥ R3', 12.5)}
        </text>
        <line x1="206" y1="214" x2="206" y2="242" stroke="#0f172a" strokeWidth="2.2" />

        {/* Q1 (CE, E1 directly grounded by CE) */}
        <rect x="294" y="88" width="118" height="106" rx="10" fill="#fef2f2" stroke="#e11d48" strokeWidth="2.4" />
        <text x="353" y="114" textAnchor="middle" fill="#be123c" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 13.5)} (CE)
        </text>
        <text x="353" y="136" textAnchor="middle" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Base: {renderSvgNotation('vi', 11.5)}
        </text>
        <text x="353" y="156" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Emitter: GND
        </text>
        <text x="353" y="176" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Out: {renderSvgNotation('C1', 11.5)}
        </text>
        <line x1="353" y1="194" x2="353" y2="242" stroke="#059669" strokeWidth="2.8" />
        <text x="362" y="224" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CE', 10.5)} SHORT
        </text>

        {/* C1 -> E2 direct wire */}
        <line x1="412" y1="144" x2="478" y2="144" stroke="#d97706" strokeWidth="3.2" />
        <polygon points="468,138 468,150 480,144" fill="#d97706" />
        <text x="445" y="132" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ic1 = ie2', 11.5)}
        </text>

        {/* Q2 (CB, B2 directly grounded by CB) */}
        <rect x="480" y="88" width="122" height="106" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
        <text x="541" y="114" textAnchor="middle" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 13.5)} (CB)
        </text>
        <text x="541" y="136" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          In: {renderSvgNotation('E2', 11.5)}
        </text>
        <text x="541" y="156" textAnchor="middle" fill="#0284c7" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Base: AC GND
        </text>
        <text x="541" y="176" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Out: {renderSvgNotation('C2', 11.5)}
        </text>
        <line x1="541" y1="194" x2="541" y2="242" stroke="#0284c7" strokeWidth="2.8" />
        <text x="550" y="224" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CB', 10.5)} SHORT
        </text>

        {/* Output C2 -> RC || RL -> vo */}
        <line x1="602" y1="144" x2="742" y2="144" stroke="#059669" strokeWidth="2.8" />
        <circle cx="678" cy="144" r="4.5" fill="#059669" />
        <line x1="678" y1="144" x2="678" y2="170" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="646" y="170" width="64" height="44" rx="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
        <text x="678" y="197" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC ∥ RL', 12.5)}
        </text>
        <line x1="678" y1="214" x2="678" y2="242" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="748" cy="144" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.6" />
        <text x="762" y="149" fill="#047857" fontSize="14.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 14.5)}
        </text>
      </svg>
    );
  }

  if (step === 3) {
    return (
      <svg
        viewBox="0 0 820 270"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 3: Small-signal equivalent circuit using Hybrid-pi model for Q1 and Common-Base T-model for Q2"
      >
        {/* Stage 1 & Stage 2 containers */}
        <rect x="136" y="20" width="268" height="202" rx="10" fill="#fef2f2" fillOpacity="0.45" stroke="#fda4af" strokeWidth="1.8" />
        <text x="270" y="40" textAnchor="middle" fill="#be123c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 12)}: HYBRID-π MODEL (CE)
        </text>

        <rect x="424" y="20" width="320" height="202" rx="10" fill="#ecfdf5" fillOpacity="0.55" stroke="#6ee7b7" strokeWidth="1.8" />
        <text x="584" y="40" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 12)}: COMMON-BASE T-MODEL (CB)
        </text>

        {/* Bottom AC Ground */}
        <line x1="36" y1="234" x2="780" y2="234" stroke="#0f172a" strokeWidth="3" />
        <text x="774" y="256" textAnchor="end" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          COMMON AC GROUND ({renderSvgNotation('E1 = B2 = 0 V', 11.5)})
        </text>

        {/* Input vi */}
        <circle cx="64" cy="126" r="18" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="64" y="131" textAnchor="middle" fill="#4f46e5" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 13.5)}
        </text>
        <line x1="64" y1="144" x2="64" y2="234" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="82" y1="126" x2="246" y2="126" stroke="#4f46e5" strokeWidth="2.6" />

        {/* R2 || R3 */}
        <circle cx="176" cy="126" r="4" fill="#0f172a" />
        <line x1="176" y1="126" x2="176" y2="150" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="150" y="150" width="52" height="46" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="176" y="178" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2∥R3', 11.5)}
        </text>
        <line x1="176" y1="196" x2="176" y2="234" stroke="#0f172a" strokeWidth="2.2" />

        {/* rπ1 */}
        <line x1="246" y1="126" x2="246" y2="150" stroke="#4f46e5" strokeWidth="2.4" />
        <rect x="228" y="150" width="36" height="46" rx="4" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.2" />
        <text x="246" y="178" textAnchor="middle" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('rπ1', 12.5)}
        </text>
        <line x1="246" y1="196" x2="246" y2="234" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="271" y="158" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('vπ1', 12.5)}
        </text>
        <text x="271" y="198" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          −
        </text>

        {/* Q1 Dependent Current Source gm1 * vπ1 */}
        <line x1="348" y1="104" x2="348" y2="132" stroke="#e11d48" strokeWidth="2.6" />
        <polygon points="348,132 374,162 348,192 322,162" fill="#ffffff" stroke="#e11d48" strokeWidth="2.4" />
        <line x1="348" y1="145" x2="348" y2="177" stroke="#e11d48" strokeWidth="2.4" />
        <polygon points="342,171 354,171 348,182" fill="#e11d48" />
        <line x1="348" y1="192" x2="348" y2="234" stroke="#e11d48" strokeWidth="2.6" />
        <text x="348" y="92" textAnchor="middle" fill="#be123c" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm1 · vπ1', 12.5)}
        </text>

        {/* Interstage Wire: C1 -> E2 (into re2) */}
        <line x1="348" y1="104" x2="474" y2="104" stroke="#d97706" strokeWidth="3.2" />
        <circle cx="412" cy="104" r="4.5" fill="#d97706" />
        <text x="412" y="88" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vc1', 12)}
        </text>

        {/* Q2 Input Resistance re2 = 1/gm2 to AC GND */}
        <line x1="474" y1="104" x2="474" y2="142" stroke="#d97706" strokeWidth="2.6" />
        <rect x="444" y="142" width="60" height="52" rx="5" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" />
        <text x="474" y="164" textAnchor="middle" fill="#92400e" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('re2', 13)}
        </text>
        <text x="474" y="183" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('= 1/gm2', 10.5)}
        </text>
        <line x1="474" y1="194" x2="474" y2="234" stroke="#d97706" strokeWidth="2.6" />

        {/* Q2 Dependent Current Source α2 * ie2 (pulling down from C2 to GND/E2) */}
        <line x1="590" y1="104" x2="590" y2="132" stroke="#059669" strokeWidth="2.6" />
        <polygon points="590,132 616,162 590,192 564,162" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
        <line x1="590" y1="145" x2="590" y2="177" stroke="#059669" strokeWidth="2.4" />
        <polygon points="584,171 596,171 590,182" fill="#059669" />
        <line x1="590" y1="192" x2="590" y2="234" stroke="#059669" strokeWidth="2.6" />
        <text x="590" y="92" textAnchor="middle" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('α2·ie2 ≈ gm1·vπ1', 12.5)}
        </text>

        {/* Output Load RC || RL -> vo */}
        <line x1="590" y1="104" x2="758" y2="104" stroke="#059669" strokeWidth="2.8" />
        <circle cx="694" cy="104" r="4.5" fill="#059669" />
        <line x1="694" y1="104" x2="694" y2="146" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="664" y="146" width="60" height="48" rx="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
        <text x="694" y="167" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'L =", 12)}
        </text>
        <text x="694" y="184" textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC∥RL', 11.5)}
        </text>
        <line x1="694" y1="194" x2="694" y2="234" stroke="#0f172a" strokeWidth="2.2" />

        <circle cx="764" cy="104" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.6" />
        <text x="778" y="109" fill="#047857" fontSize="14.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 14.5)}
        </text>
      </svg>
    );
  }

  // Step 4: Final Simplified AC Model & Signal Flow Summary
  return (
    <svg
      viewBox="0 0 820 265"
      className="w-full h-auto block"
      role="img"
      aria-label="Step 4: Final simplified Cascode AC equivalent highlighting Av1 equals minus 1, Miller suppression, and full output gain Av equals minus gm times R prime L"
    >
      {/* Clean 3-Block Flow Diagram + Miller Callout */}
      {/* Input Block */}
      <rect x="24" y="64" width="160" height="128" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
      <text x="104" y="92" textAnchor="middle" fill="#312e81" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        INPUT PORT
      </text>
      <text x="104" y="122" textAnchor="middle" fill="#4338ca" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ri = R2∥R3∥rπ1', 13)}
      </text>
      <text x="104" y="150" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vπ1 = vi', 12)}
      </text>
      <text x="104" y="174" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('CM,in ≈ 2·Cµ1', 11.5)}
      </text>

      {/* Arrow 1 */}
      <line x1="184" y1="128" x2="234" y2="128" stroke="#4f46e5" strokeWidth="3" />
      <polygon points="224,121 224,135 238,128" fill="#4f46e5" />

      {/* Stage 1 (CE Q1) */}
      <rect x="240" y="54" width="218" height="148" rx="12" fill="#fef2f2" stroke="#e11d48" strokeWidth="2.6" />
      <text x="349" y="82" textAnchor="middle" fill="#9f1239" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        STAGE 1 · {renderSvgNotation('Q1', 13.5)} (CE)
      </text>
      <text x="349" y="110" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Load = {renderSvgNotation('re2 = 1/gm2', 12.5)}
      </text>
      <rect x="266" y="124" width="166" height="32" rx="6" fill="#ffffff" stroke="#fda4af" strokeWidth="1.8" />
      <text x="349" y="145" textAnchor="middle" fill="#be123c" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Av1 = −gm1·re2 ≈ −1', 13.5)}
      </text>
      <text x="349" y="182" textAnchor="middle" fill="#9f1239" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Miller Effect Eliminated!
      </text>

      {/* Arrow 2 */}
      <line x1="458" y1="128" x2="516" y2="128" stroke="#d97706" strokeWidth="3" />
      <polygon points="506,121 506,135 520,128" fill="#d97706" />
      <text x="488" y="114" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ic1 ≈ ie2', 12)}
      </text>

      {/* Stage 2 (CB Q2) */}
      <rect x="522" y="54" width="274" height="148" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="2.6" />
      <text x="659" y="82" textAnchor="middle" fill="#065f46" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        STAGE 2 · {renderSvgNotation('Q2', 13.5)} (CB) → OUTPUT
      </text>
      <text x="659" y="110" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("Av2 = +gm2·(RC∥RL)", 12.5)}
      </text>
      <rect x="542" y="124" width="234" height="32" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.8" />
      <text x="659" y="145" textAnchor="middle" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("Av(Cascode) = −gm1·(RC∥RL)", 13.5)}
      </text>
      <text x="659" y="182" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ro(Cascode) ≈ RC ∥ (β2·ro2)', 11.5)}
      </text>

      {/* Bottom Takeaway Strip */}
      <rect x="24" y="218" width="772" height="34" rx="8" fill="#0f172a" />
      <text x="410" y="240" textAnchor="middle" fill="#f8fafc" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        OVERALL RESULT:  Same High Gain as CE ({renderSvgNotation('−gm·R\'L', 12.5)})  +  No Miller Penalty  +  Ultra-High {renderSvgNotation('Ro', 12.5)}
      </text>
    </svg>
  );
};

/* ============================================================================
 * MAIN TOPIC 1.7 COMPONENT: CASCODE AMPLIFIER
 * ==========================================================================*/
export const Topic7CascodeAmplifier: React.FC<Topic7CascodeAmplifierProps> = ({
  onAskTutor,
}) => {
  const [activeBlock, setActiveBlock] = useState<CascodeBlockId>('q1');
  const [acDerivStep, setAcDerivStep] = useState<CascodeDerivStep>(1);

  // Step 03 Interactive Lab State (CE vs. Cascode Miller & Bandwidth Comparison)
  const [rLPrimeKohm, setRLPrimeKohm] = useState<number>(4.0);
  const [gmMaPerV, setGmMaPerV] = useState<number>(40);
  const [rsigKohm, setRsigKohm] = useState<number>(1.5);
  const [cmuPf, setCmuPf] = useState<number>(3.0);

  // Step 04 Concept Check State
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const selectedBlockSpec =
    CASCODE_BLOCKS.find((b) => b.id === activeBlock) ?? CASCODE_BLOCKS[0];

  const lab = useMemo(() => {
    const beta = 100;
    const cPiPf = 10.0;

    // Midband voltage gain magnitude (identical for CE and Cascode!)
    const avMag = gmMaPerV * rLPrimeKohm; // mA/V * kOhm = V/V
    const avDb = 20 * Math.log10(Math.max(1, avMag));

    // Input resistances
    const rPiKohm = beta / gmMaPerV;
    const rSigEffKohm = (rsigKohm * rPiKohm) / (rsigKohm + rPiKohm);

    // Miller Input Capacitance (CE vs. Cascode)
    const cMillerCePf = cmuPf * (1 + avMag);
    const cMillerCascodePf = cmuPf * 2; // Av1 ≈ -1 => (1 - Av1) = 2
    const millerReductionFactor = cMillerCePf / cMillerCascodePf;

    // Total effective input capacitance
    const cInCePf = cPiPf + cMillerCePf;
    const cInCascodePf = cPiPf + cMillerCascodePf;

    // Open-Circuit Time Constants (OCTCs) for Upper -3 dB Cutoff fH
    const tauCeSec =
      rSigEffKohm * 1e3 * (cInCePf * 1e-12) +
      rLPrimeKohm * 1e3 * (cmuPf * 1e-12);
    const fHCeHz = 1 / (2 * Math.PI * tauCeSec);

    const re2Ohm = 1 / (gmMaPerV * 1e-3);
    const tauCascodeIn = rSigEffKohm * 1e3 * (cInCascodePf * 1e-12);
    const tauCascodeMid = re2Ohm * ((cmuPf + cPiPf) * 1e-12);
    const tauCascodeOut = rLPrimeKohm * 1e3 * (cmuPf * 1e-12);
    const fHCascodeHz =
      1 / (2 * Math.PI * (tauCascodeIn + tauCascodeMid + tauCascodeOut));

    const bwGainFactor = fHCascodeHz / fHCeHz;

    // Intrinsic transistor output resistance (VA = 100 V => ro = VA / IC = 100k at 1 mA / gm=40)
    const roCeKohm = 100 * (40 / gmMaPerV);
    const roCascodeMohm = (beta * roCeKohm) / 1000;

    // Build normalized Bode magnitude curves from 10 kHz (log=4) to 100 MHz (log=8)
    const xLeft = 58;
    const xRight = 612;
    const yTop = 28;
    const yBottom = 180;
    const logMin = 4; // 10 kHz
    const logMax = 8; // 100 MHz

    const freqToX = (hz: number) => {
      const logF = Math.log10(Math.max(1e4, Math.min(1e8, hz)));
      return xLeft + ((logF - logMin) / (logMax - logMin)) * (xRight - xLeft);
    };

    const dbToY = (db: number) => {
      const clamped = Math.max(-24, Math.min(0, db));
      return yTop + (-clamped / 24) * (yBottom - yTop);
    };

    const cePts: string[] = [];
    const cascodePts: string[] = [];
    const samples = 110;
    for (let i = 0; i <= samples; i++) {
      const logF = logMin + (i / samples) * (logMax - logMin);
      const f = Math.pow(10, logF);
      const x = xLeft + ((logF - logMin) / (logMax - logMin)) * (xRight - xLeft);

      const dbCe = -10 * Math.log10(1 + Math.pow(f / fHCeHz, 2));
      const dbCascode = -10 * Math.log10(1 + Math.pow(f / fHCascodeHz, 2));

      cePts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${dbToY(dbCe).toFixed(1)}`);
      cascodePts.push(
        `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${dbToY(dbCascode).toFixed(1)}`
      );
    }

    return {
      avMag,
      avDb,
      cMillerCePf,
      cMillerCascodePf,
      millerReductionFactor,
      fHCeHz,
      fHCascodeHz,
      bwGainFactor,
      roCeKohm,
      roCascodeMohm,
      cePath: cePts.join(' '),
      cascodePath: cascodePts.join(' '),
      fHCeX: freqToX(fHCeHz),
      fHCascodeX: freqToX(fHCascodeHz),
      minus3Y: dbToY(-3),
    };
  }, [rLPrimeKohm, gmMaPerV, rsigKohm, cmuPf]);

  const formatFreq = (hz: number) => {
    if (hz >= 1e6) return `${(hz / 1e6).toFixed(2)} MHz`;
    return `${(hz / 1e3).toFixed(0)} kHz`;
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const applyPreset = (preset: 'standard' | 'highgain' | 'rf') => {
    if (preset === 'standard') {
      setRLPrimeKohm(4.0);
      setGmMaPerV(40);
      setRsigKohm(1.5);
      setCmuPf(3.0);
    } else if (preset === 'highgain') {
      setRLPrimeKohm(8.0);
      setGmMaPerV(60);
      setRsigKohm(2.5);
      setCmuPf(4.0);
    } else {
      setRLPrimeKohm(2.0);
      setGmMaPerV(50);
      setRsigKohm(0.8);
      setCmuPf(1.5);
    }
  };

  const answeredCount = Object.keys(answers).length;
  const correctCount = TOPIC7_QUESTIONS.filter(
    (q) => answers[q.id] === q.correctId
  ).length;

  return (
    <div className="space-y-6">
      {/* ==================== HERO HEADER ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-mono font-semibold text-indigo-600">
              UNIT 1 · TOPIC 1.7 · WIDEBAND COMPOSITE AMPLIFIER
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              Cascode Amplifier (CE–CB Composite Stage)
            </h2>
            <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
              Combine a Common-Emitter (<MathFormula formula="Q1" />) stage with a stacked Common-Base (<MathFormula formula="Q2" />) stage to eliminate the Miller Effect, extend high-frequency bandwidth <MathFormula formula="fH" />, and boost output resistance <MathFormula formula="Ro" />—without losing voltage gain.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onAskTutor(
                'Walk me step-by-step through how a BJT Cascode amplifier (CE Q1 + CB Q2) eliminates the Miller Effect while keeping full CE voltage gain Av = −gm·(RC∥RL).'
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Ask AI Tutor About Cascode
          </button>
        </div>

        {/* Classroom Quick Jump Navigation */}
        <nav
          aria-label="Topic 1.7 lecture steps"
          className="mt-5 pt-4 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-2"
        >
          {[
            { id: 't17-step1', num: 'Step 01', title: 'CE–CB Circuit & Roles' },
            { id: 't17-step2', num: 'Step 02', title: '4-Step AC Derivation' },
            { id: 't17-step3', num: 'Step 03', title: 'Miller & fH Live Lab' },
            { id: 't17-step4', num: 'Step 04', title: 'Concept Check Quiz' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className="text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-indigo-50/70 border border-slate-200 hover:border-indigo-300 transition-colors"
            >
              <div className="text-[11px] font-mono font-bold text-indigo-600">
                {item.num}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-900 mt-0.5 truncate">
                {item.title}
              </div>
            </button>
          ))}
        </nav>
      </section>

      {/* ==================== WHAT IS A CASCODE? (BRIDGE FROM TOPIC 1.6) ==================== */}
      <section className="bg-white rounded-xl border border-indigo-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-indigo-50/60 border-b border-indigo-200">
          <p className="text-xs font-mono font-semibold text-indigo-700 mb-0.5">
            FOUNDATION · CONNECTING TOPIC 1.6 TO TOPIC 1.7
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            What Is a Cascode Amplifier—and Why Do We Need It?
          </h3>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Crisp Definition & Signal Flow */}
          <div className="lg:col-span-7 space-y-3">
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-snug">
              <li>
                A <strong>Cascode amplifier</strong> is a two-transistor composite stage made of a <strong>Common-Emitter (<MathFormula formula="Q1" />) stage directly driving a Common-Base (<MathFormula formula="Q2" />) stage</strong>.
              </li>
              <li>
                <strong>The Problem in Topics 1.5–1.6:</strong> A high-gain CE stage suffers from the <strong>Miller Effect</strong>—its internal capacitance <MathFormula formula="Cµ" /> appears multiplied by <MathFormula formula="(1 + |Av|)" /> at the input, severely limiting high-frequency bandwidth <MathFormula formula="fH" />.
              </li>
              <li>
                <strong>The Cascode Solution:</strong> Stacking CB transistor <MathFormula formula="Q2" /> on top of <MathFormula formula="Q1" /> clamps <MathFormula formula="Q1" />’s voltage gain to <MathFormula formula="Av1 ≈ −1" /> (killing Miller capacitance), while <MathFormula formula="Q2" /> restores the full voltage gain <MathFormula formula="Av = −gm · R'L" />.
              </li>
            </ul>

            {/* Simple Signal-Flow Strip */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                Input <MathFormula formula="vi" />
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-rose-50 border border-rose-200 text-rose-900">
                <MathFormula formula="Q1" /> (CE · <MathFormula formula="Av1 ≈ −1" />)
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-mono text-xs">
                <MathFormula formula="re2 = 1/gm2" />
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900">
                <MathFormula formula="Q2" /> (CB · <MathFormula formula="Av2 = +gm2·R'L" />)
              </span>
              <span className="text-indigo-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700">
                Output <MathFormula formula="vo" />
              </span>
            </div>
          </div>

          {/* Right: Bridge Comparison (Topic 1.6 -> Topic 1.7) */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <div className="text-[11px] font-mono font-bold text-slate-700 uppercase">
              From Topic 1.6 (CE–CE) → Topic 1.7 (CE–CB Cascode)
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-snug">
              <li>
                <strong>Goal:</strong> Topic 1.6 cascades CE–CE for <em>maximum gain</em>; Topic 1.7 stacks CE–CB for <em>wide bandwidth &amp; high <MathFormula formula="Ro" /></em>.
              </li>
              <li>
                <strong>Coupling:</strong> No inter-stage capacitor—<MathFormula formula="Q1" />’s collector connects <em>directly</em> to <MathFormula formula="Q2" />’s emitter.
              </li>
              <li>
                <strong>Miller Cap:</strong> Drops from <MathFormula formula="Cµ(1 + |Av|)" /> down to just <MathFormula formula="2 · Cµ" />.
              </li>
              <li>
                <strong>Output Resistance:</strong> Boosted from <MathFormula formula="ro" /> up to <MathFormula formula="β · ro" />.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 01: CASCODE CIRCUIT ARCHITECTURE & INTERACTIVE BLOCK INSPECTOR
       * ==================================================================*/}
      <section
        id="t17-step1"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-50/80 border-b border-slate-200">
          <p className="text-xs font-mono font-semibold text-indigo-600 mb-0.5">
            STEP 01 · BJT CASCODE ARCHITECTURE &amp; COMPONENT ROLES
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            How Q1 (CE) and Q2 (CB) Work Together
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Click any functional block right below the schematic to highlight it on the circuit and inspect its DC and AC roles.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Full-Width Projector-Clear Schematic */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <CascodeSchematicSvg activeBlock={activeBlock} />
            </div>
          </div>

          {/* Interactive Block Selector Tabs Directly Below Schematic */}
          <div className="space-y-3">
            <div
              className="grid grid-cols-2 lg:grid-cols-4 gap-2"
              role="tablist"
              aria-label="Inspect Cascode circuit blocks"
            >
              {CASCODE_BLOCKS.map((block) => {
                const active = activeBlock === block.id;
                return (
                  <button
                    key={block.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveBlock(block.id)}
                    className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/60'
                    }`}
                  >
                    {block.tabLabel}
                  </button>
                );
              })}
            </div>

            {/* Active Block Inspector Card */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/25 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm sm:text-base font-bold text-slate-900">
                  {selectedBlockSpec.title}
                </h4>
                <MathFormula
                  formula={selectedBlockSpec.keyEquation}
                  className="text-xs sm:text-sm font-bold text-indigo-800"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-amber-800 uppercase">
                    DC Biasing Role
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-snug">
                    {selectedBlockSpec.dcRole.map((pt) => (
                      <li key={pt}>
                        <RichMathText text={pt} inline />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-indigo-800 uppercase">
                    AC Signal Role
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-snug">
                    {selectedBlockSpec.acRole.map((pt) => (
                      <li key={pt}>
                        <RichMathText text={pt} inline />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Golden Advantages of the Cascode */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-xl border border-rose-200 bg-rose-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-rose-800 inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                ADVANTAGE 1 · NO MILLER EFFECT
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  <MathFormula formula="Q2" /> loads <MathFormula formula="Q1" /> with tiny <MathFormula formula="re2 = 1/gm2" />.
                </li>
                <li>
                  Clamps <MathFormula formula="Q1" />’s gain to <MathFormula formula="Av1 ≈ −1" />.
                </li>
                <li>
                  Slashes <MathFormula formula="CM,in" /> down to <MathFormula formula="2 · Cµ1" />, extending <MathFormula formula="fH" />.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-indigo-800 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                ADVANTAGE 2 · FULL CE GAIN
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  All AC collector current <MathFormula formula="ic1" /> passes through <MathFormula formula="Q2" /> (<MathFormula formula="α2 ≈ 1" />).
                </li>
                <li>
                  <MathFormula formula="Q2" /> converts current into voltage across <MathFormula formula="RC ∥ RL" />.
                </li>
                <li>
                  Overall gain stays <MathFormula formula="Av(Cascode) = −gm1 · (RC ∥ RL)" />.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-emerald-800 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                ADVANTAGE 3 · ULTRA-HIGH Ro
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  <MathFormula formula="Q2" /> shields <MathFormula formula="Q1" />’s collector from output voltage swings.
                </li>
                <li>
                  Intrinsic transistor output resistance rises to <MathFormula formula="β2 · ro2" />.
                </li>
                <li>
                  Ideal for high-gain IC amplifiers and precision current mirrors.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: 4-STEP AC EQUIVALENT CIRCUIT & SYMBOLIC DERIVATION
       * ==================================================================*/}
      <section
        id="t17-step2"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50/70">
          <p className="text-xs font-mono font-semibold text-indigo-600 mb-1">
            STEP 02 · SMALL-SIGNAL AC EQUIVALENT CIRCUIT &amp; DERIVATION
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            How to Derive the Cascode AC Equivalent &amp; Gain Equations (Step-by-Step)
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Step through the transformation from the full stacked circuit to the Hybrid-π + Common-Base T-model to derive every symbolic Cascode equation.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-indigo-600" />
                STEP {acDerivStep} OF 4 · {CASCODE_DERIV_STEPS[acDerivStep - 1].shortTitle.toUpperCase()}
              </div>
              <button
                type="button"
                onClick={() =>
                  setAcDerivStep((prev) =>
                    prev === 4 ? 1 : ((prev + 1) as CascodeDerivStep)
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
              >
                {acDerivStep === 4 ? 'Replay 1 → 4' : `Next Step (${acDerivStep + 1}/4)`}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Full-Width Projector-Clear Circuit Canvas */}
            <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
              <div className="max-w-5xl mx-auto">
                <CascodeAcDerivationDiagram step={acDerivStep} />
              </div>
            </div>

            {/* 4-Step Switcher Directly Below the Circuit */}
            <div
              className="grid grid-cols-2 lg:grid-cols-4 gap-2"
              role="tablist"
              aria-label="Derive Cascode AC equivalent circuit step by step"
            >
              {CASCODE_DERIV_STEPS.map((item) => {
                const isActive = acDerivStep === item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setAcDerivStep(item.step)}
                    className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/60'
                    }`}
                  >
                    {item.shortTitle}
                  </button>
                );
              })}
            </div>

            {/* Active Step's Matching Derivation Card */}
            {CASCODE_DERIV_STEPS.filter((item) => item.step === acDerivStep).map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-white border border-indigo-200 p-4 space-y-3"
              >
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  Step {item.step} Derivation — {item.heading}
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-800 leading-snug">
                  {item.bullets.map((pt) => (
                    <li key={pt}>
                      <RichMathText text={pt} inline />
                    </li>
                  ))}
                </ul>

                {/* Step 4: Pure Symbolic Equations Only */}
                {acDerivStep === 4 && (
                  <div className="pt-3 border-t border-slate-200 space-y-2.5">
                    <div className="text-sm font-bold text-slate-900">
                      Cascode Small-Signal Equations (Symbolic Summary)
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs sm:text-sm">
                      <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-800">1. Input Resistance:</span>
                        <MathFormula formula="Ri(Cascode) = R2 ∥ R3 ∥ rπ1" className="font-bold text-slate-900" />
                      </div>

                      <div className="rounded-lg bg-rose-50/70 border border-rose-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-rose-900">2. Stage 1 (CE) Gain:</span>
                        <MathFormula formula="Av1 = −gm1 · re2 = −gm1 / gm2 ≈ −1" className="font-bold text-rose-950" />
                      </div>

                      <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-800">3. Stage 2 (CB) Gain:</span>
                        <MathFormula formula="Av2 = +gm2 · (RC ∥ RL)" className="font-bold text-slate-900" />
                      </div>

                      <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-emerald-900">4. Overall Midband Gain:</span>
                        <MathFormula formula="Av(Cascode) = Av1 · Av2 = −gm1 · (RC ∥ RL)" className="font-bold text-emerald-950" />
                      </div>

                      <div className="rounded-lg bg-sky-50/70 border border-sky-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-sky-900">5. Input Miller Capacitance:</span>
                        <MathFormula formula="CM,in(Cascode) = Cµ1(1 − Av1) ≈ 2 · Cµ1" className="font-bold text-sky-950" />
                      </div>

                      <div className="rounded-lg bg-indigo-50/70 border border-indigo-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-indigo-900">6. Output Resistance:</span>
                        <MathFormula formula="Ro(Cascode) = RC ∥ [ro2(1 + gm2·ro1)] ≈ RC ∥ (β2·ro2)" className="font-bold text-indigo-950" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 03: INTERACTIVE MILLER EFFECT & BANDWIDTH EXTENSION LAB
       * ==================================================================*/}
      <section
        id="t17-step3"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <p className="text-xs font-mono font-semibold text-indigo-600 mb-1">
            STEP 03 · INTERACTIVE MILLER EFFECT &amp; BANDWIDTH LAB
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            Compare Single CE vs. Cascode Bandwidth (<MathFormula formula="fH" />) &amp; Miller Capacitance (<MathFormula formula="CM,in" />)
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Adjust <MathFormula formula="R'L" />, <MathFormula formula="gm" />, <MathFormula formula="Rsig" />, and <MathFormula formula="Cµ" /> directly below the Bode plot to watch both stages keep identical midband gain while Cascode pushes <MathFormula formula="fH" /> far to the right.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {/* 4-Card KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-slate-700 uppercase">
                Midband Gain (Both)
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-slate-950 tabular-nums">
                {lab.avMag.toFixed(0)} V/V ({lab.avDb.toFixed(1)} dB)
              </div>
              <div className="text-[11px] font-mono text-slate-600">
                Identical <MathFormula formula="|Av| = gm·R'L" className="text-slate-700" />
              </div>
            </div>

            <div className="rounded-xl bg-rose-50/60 border border-rose-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-rose-800 uppercase">
                Miller Cap <MathFormula formula="CM,in" className="normal-case text-rose-800" />
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-rose-900 tabular-nums">
                {lab.cMillerCePf.toFixed(0)} → {lab.cMillerCascodePf.toFixed(1)} pF
              </div>
              <div className="text-[11px] font-mono text-rose-800">
                {lab.millerReductionFactor.toFixed(0)}× smaller in Cascode
              </div>
            </div>

            <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-indigo-800 uppercase">
                Upper Cutoff <MathFormula formula="fH" className="normal-case text-indigo-800" />
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-indigo-950 tabular-nums">
                {formatFreq(lab.fHCeHz)} → {formatFreq(lab.fHCascodeHz)}
              </div>
              <div className="text-[11px] font-mono text-indigo-700">
                {lab.bwGainFactor.toFixed(1)}× wider bandwidth
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 px-3 py-2.5">
              <div className="text-[10px] font-mono font-bold text-emerald-800 uppercase">
                Intrinsic Output <MathFormula formula="Ro" className="normal-case text-emerald-800" />
              </div>
              <div className="mt-0.5 text-lg font-bold font-mono text-emerald-950 tabular-nums">
                {lab.roCeKohm.toFixed(0)} kΩ → {lab.roCascodeMohm.toFixed(1)} MΩ
              </div>
              <div className="text-[11px] font-mono text-emerald-800">
                ~100× boost (<MathFormula formula="β·ro" className="text-emerald-800" />)
              </div>
            </div>
          </div>

          {/* High-Frequency Bode Comparison SVG (Full Width Above Sliders) */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-600" />
                HIGH-FREQUENCY RESPONSE: SINGLE CE (DASHED ROSE) VS. CASCODE (SOLID INDIGO)
              </span>
              <span className="font-mono text-emerald-700 font-semibold">
                Bandwidth Gain: +{lab.bwGainFactor.toFixed(1)}×
              </span>
            </div>

            <svg
              viewBox="0 0 640 222"
              className="w-full max-h-[260px] h-auto block mx-auto"
              role="img"
              aria-label="Normalized high-frequency Bode magnitude plot comparing Single Common-Emitter amplifier cutoff fH(CE) against Cascode amplifier cutoff fH(Cascode)"
            >
              {/* Shaded Bandwidth Extension Zone between fH(CE) and fH(Cascode) */}
              <rect
                x={lab.fHCeX}
                y="28"
                width={Math.max(4, lab.fHCascodeX - lab.fHCeX)}
                height="152"
                fill="#eef2ff"
                opacity="0.85"
              />

              {/* Horizontal dB Gridlines */}
              {[0, -6, -12, -18, -24].map((db) => {
                const y = 28 + (-db / 24) * (180 - 28);
                return (
                  <g key={db}>
                    <line x1="58" y1={y} x2="612" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                    <text
                      x="50"
                      y={y + 3.5}
                      textAnchor="end"
                      fill="#475569"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {db} dB
                    </text>
                  </g>
                );
              })}

              {/* -3 dB Reference Line */}
              <line
                x1="58"
                y1={lab.minus3Y}
                x2="612"
                y2={lab.minus3Y}
                stroke="#dc2626"
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />
              <text
                x="608"
                y={lab.minus3Y - 5}
                textAnchor="end"
                fill="#dc2626"
                fontSize="9.5"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                −3 dB Cutoff
              </text>

              {/* Log Frequency Ticks (10 kHz to 100 MHz) */}
              {[
                { log: 4, label: '10 kHz' },
                { log: 5, label: '100 kHz' },
                { log: 6, label: '1 MHz' },
                { log: 7, label: '10 MHz' },
                { log: 8, label: '100 MHz' },
              ].map((t) => {
                const x = 58 + ((t.log - 4) / 4) * (612 - 58);
                return (
                  <g key={t.label}>
                    <line x1={x} y1="28" x2={x} y2="180" stroke="#f1f5f9" strokeWidth="1" />
                    <text
                      x={x}
                      y="197"
                      textAnchor="middle"
                      fill="#475569"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {t.label}
                    </text>
                  </g>
                );
              })}

              {/* Axes */}
              <line x1="58" y1="180" x2="612" y2="180" stroke="#0f172a" strokeWidth="2" />
              <line x1="58" y1="24" x2="58" y2="180" stroke="#0f172a" strokeWidth="2" />

              {/* Single CE Curve (Dashed Rose) */}
              <path
                d={lab.cePath}
                fill="none"
                stroke="#e11d48"
                strokeWidth="2.6"
                strokeDasharray="7 4"
              />

              {/* Cascode Curve (Solid Indigo) */}
              <path
                d={lab.cascodePath}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="3.4"
                strokeLinejoin="round"
              />

              {/* Cutoff Vertical Markers & Dots */}
              <line
                x1={lab.fHCeX}
                y1={lab.minus3Y}
                x2={lab.fHCeX}
                y2="180"
                stroke="#e11d48"
                strokeWidth="1.6"
                strokeDasharray="3 3"
              />
              <circle cx={lab.fHCeX} cy={lab.minus3Y} r="5" fill="#e11d48" />
              <text
                x={Math.max(108, lab.fHCeX - 6)}
                y="170"
                textAnchor="end"
                fill="#be123c"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                {renderSvgNotation('fH(CE)', 10.5)}
              </text>

              <line
                x1={lab.fHCascodeX}
                y1={lab.minus3Y}
                x2={lab.fHCascodeX}
                y2="180"
                stroke="#4f46e5"
                strokeWidth="1.6"
                strokeDasharray="3 3"
              />
              <circle cx={lab.fHCascodeX} cy={lab.minus3Y} r="5" fill="#4f46e5" />
              <text
                x={Math.min(540, lab.fHCascodeX + 6)}
                y="170"
                textAnchor="start"
                fill="#3730a3"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                {renderSvgNotation('fH(Cascode)', 10.5)}
              </text>

              {/* Bandwidth Extension Arrow Label */}
              {lab.fHCascodeX - lab.fHCeX > 72 && (
                <text
                  x={(lab.fHCeX + lab.fHCascodeX) / 2}
                  y="74"
                  textAnchor="middle"
                  fill="#4338ca"
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  +{lab.bwGainFactor.toFixed(1)}× BW
                </text>
              )}

              <text
                x="612"
                y="214"
                textAnchor="end"
                fill="#475569"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                Frequency f (Logarithmic Scale) →
              </text>
            </svg>
          </div>

          {/* Interactive Controls Directly Below Bode Plot */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-200/60">
              <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                MILLER &amp; HIGH-FREQUENCY CONTROLS
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-white border border-indigo-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => applyPreset('standard')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Balanced Lab
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('highgain')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  High-Gain Miller Stress
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('rf')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  RF Wideband
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t17-rl">
                    Effective Load <MathFormula formula="R'L" />
                  </label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {rLPrimeKohm.toFixed(1)} kΩ
                  </span>
                </div>
                <input
                  id="t17-rl"
                  type="range"
                  min={1.0}
                  max={10.0}
                  step={0.2}
                  value={rLPrimeKohm}
                  onChange={(e) => setRLPrimeKohm(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t17-gm">
                    Transconductance <MathFormula formula="gm" />
                  </label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">
                    {gmMaPerV} mA/V
                  </span>
                </div>
                <input
                  id="t17-gm"
                  type="range"
                  min={20}
                  max={80}
                  step={5}
                  value={gmMaPerV}
                  onChange={(e) => setGmMaPerV(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t17-rsig">
                    Source Res. <MathFormula formula="Rsig" />
                  </label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">
                    {rsigKohm.toFixed(1)} kΩ
                  </span>
                </div>
                <input
                  id="t17-rsig"
                  type="range"
                  min={0.5}
                  max={5.0}
                  step={0.1}
                  value={rsigKohm}
                  onChange={(e) => setRsigKohm(parseFloat(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t17-cmu">
                    Junction Cap <MathFormula formula="Cµ" />
                  </label>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">
                    {cmuPf.toFixed(1)} pF
                  </span>
                </div>
                <input
                  id="t17-cmu"
                  type="range"
                  min={1.0}
                  max={10.0}
                  step={0.5}
                  value={cmuPf}
                  onChange={(e) => setCmuPf(parseFloat(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>
            </div>
          </div>

          {/* Crisp Comparison Table: Single CE vs. Cascode */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="py-2.5 px-4">Parameter</th>
                  <th className="py-2.5 px-4">Single Common-Emitter (CE)</th>
                  <th className="py-2.5 px-4 text-indigo-900 bg-indigo-50/50">
                    Cascode Amplifier (CE–CB)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Overall Midband Gain
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="Av = −gm · (RC ∥ RL)" />
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 font-medium">
                    <MathFormula formula="Av = −gm · (RC ∥ RL)" /> (Same)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Input Resistance <MathFormula formula="Ri" />
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="RB ∥ rπ1" /> (Moderate)
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 font-medium">
                    <MathFormula formula="R2 ∥ R3 ∥ rπ1" /> (Same)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Miller Input Cap <MathFormula formula="CM,in" />
                  </td>
                  <td className="py-2.5 px-4 text-rose-800">
                    <MathFormula formula="Cµ(1 + gm · R'L)" className="text-rose-800" /> (Very Large)
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 text-emerald-900 font-semibold">
                    <MathFormula formula="≈ 2 · Cµ" className="text-emerald-900" /> (Drastically Reduced)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Upper Cutoff <MathFormula formula="fH" />
                  </td>
                  <td className="py-2.5 px-4 text-rose-800">Limited by Miller pole</td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 text-emerald-900 font-semibold">
                    Much higher (Wideband / RF ready)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    Intrinsic Output Res. <MathFormula formula="Ro" />
                  </td>
                  <td className="py-2.5 px-4">
                    <MathFormula formula="ro" /> (Moderate)
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 text-emerald-900 font-semibold">
                    <MathFormula formula="≈ β · ro" className="text-emerald-900" /> (Ultra-High)
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    DC Voltage Headroom
                  </td>
                  <td className="py-2.5 px-4 text-emerald-800">
                    Wider swing (1 transistor stacked)
                  </td>
                  <td className="py-2.5 px-4 bg-indigo-50/25 text-amber-900">
                    Slightly reduced swing (2 transistors stacked: <MathFormula formula="VCE1 + VCE2" />)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 04: CLASSROOM CONCEPT CHECK
       * ==================================================================*/}
      <section
        id="t17-step4"
        className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5 scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono font-semibold text-indigo-600 mb-0.5">
              STEP 04 · CLASSROOM WRAP-UP &amp; CONCEPT CHECK
            </p>
            <h3 className="text-lg font-bold text-slate-900">
              Topic 1.7 Mastery Check ({correctCount} / {TOPIC7_QUESTIONS.length} Correct)
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Poll the class on each question before clicking an option to reveal the verification.
            </p>
          </div>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Check
            </button>
          )}
        </div>

        <div className="space-y-4">
          {TOPIC7_QUESTIONS.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctId;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3"
              >
                <div className="text-sm font-semibold text-slate-900 leading-relaxed">
                  <span className="font-mono text-indigo-600 mr-2">Q{idx + 1}.</span>
                  <RichMathText text={q.prompt} inline />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {q.options.map((opt) => {
                    const selected = chosen === opt.id;
                    const showRight = chosen && opt.id === q.correctId;
                    const showWrong = selected && opt.id !== q.correctId;

                    let btnStyle =
                      'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40';
                    if (showRight) {
                      btnStyle =
                        'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                    } else if (showWrong) {
                      btnStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors flex items-start gap-2 ${btnStyle}`}
                      >
                        <span className="font-mono font-bold uppercase text-[11px] mt-0.5 shrink-0">
                          {opt.id})
                        </span>
                        <span className="leading-snug">
                          <RichMathText text={opt.label} inline />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {chosen && (
                  <div
                    className={`rounded-lg px-3.5 py-2.5 text-xs leading-relaxed flex items-start gap-2 ${
                      isCorrect
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-950'
                        : 'bg-rose-50 border border-rose-200 text-rose-950'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <strong>{isCorrect ? 'Correct! ' : 'Check again: '}</strong>
                      <RichMathText text={q.explanation} inline />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
