import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { MathFormula, RichMathText, formatProseNotation, renderSvgNotation } from './MathFormula';
import { DerivationBoard, Eq, EqBox, Frac } from './DerivationBoard';

interface Topic10MosDiffSmallSignalProps {
  onAskTutor: (prompt: string) => void;
}

type SmallSigBlockId = 'virtualGnd' | 'diffHalf' | 'cmHalf' | 'mismatch';
type SmallSigStep = 1 | 2 | 3 | 4;
type OutputMode = 'differential' | 'singleEnded';

interface BlockSpec {
  id: SmallSigBlockId;
  tabLabel: string;
  title: string;
  howItWorks: string[];
  circuitImpact: string[];
  keyEquation: string;
}

const SMALL_SIG_BLOCKS: BlockSpec[] = [
  {
    id: 'virtualGnd',
    tabLabel: 'Node S · Virtual AC Ground',
    title: 'Symmetry Axis & Virtual AC Ground at Common-Source Node S',
    howItWorks: [
      'Apply balanced differential inputs `vg1 = +vid/2` and `vg2 = −vid/2`. `M1` tries to pull `vS` up by the exact same amount `M2` tries to pull `vS` down.',
      'Because `iD1` rises by `+Δi` while `iD2` falls by `−Δi`, **zero AC signal current enters `RSS`** (`is = +Δi − Δi = 0`), so **`vs = 0 V` (Virtual AC Ground)**!',
    ],
    circuitImpact: [
      'For pure differential signals, the finite tail resistance `RSS` disappears completely from the small-signal gain equation.',
      'This lets us slice the differential pair down the middle and analyze a simple single-transistor **Differential Half-Circuit**.',
    ],
    keyEquation: 'vs = 0 V (AC)   ⇒   vgs1 = +vid / 2,   vgs2 = −vid / 2',
  },
  {
    id: 'diffHalf',
    tabLabel: 'Differential Half-Circuit',
    title: 'Common-Source Differential Half-Circuit (Gain Ad)',
    howItWorks: [
      'With Node S grounded for AC, each side acts as an independent Common-Source (CS) amplifier driven by `±vid/2` with drain load `RD ∥ ro`.',
      'Drain `D1` swings negatively (`vd1 = −gm·(RD∥ro)·vid/2`) while Drain `D2` swings equally positively (`vd2 = +gm·(RD∥ro)·vid/2`).',
    ],
    circuitImpact: [
      'Taking the **differential output** (`vod = vd2 − vd1`) doubles the swing, restoring the full CS gain magnitude **`Ad = +gm·(RD ∥ ro)`**.',
      'Taking a **single-ended output** (`vd1` or `vd2`) cuts the voltage gain exactly in half: **`|Ad(SE)| = (1/2)·gm·(RD ∥ ro)`**.',
    ],
    keyEquation: 'Ad(diff) = gm · (RD ∥ ro)   |   |Ad(SE)| = ½ · gm · (RD ∥ ro)',
  },
  {
    id: 'cmHalf',
    tabLabel: 'Common-Mode Half-Circuit',
    title: 'Splitting RSS into 2·RSS Along the Mirror Axis (Gain Acm)',
    howItWorks: [
      'When both gates receive the same AC noise `vcm`, the two halves move identically—so no current crosses the center symmetry line.',
      'Replacing the shared tail resistor `RSS` with two equal parallel resistors **`2·RSS ∥ 2·RSS`** lets us slice cleanly between them!',
    ],
    circuitImpact: [
      'Each common-mode half-circuit is a **CS stage with source degeneration `2·RSS`**, yielding tiny single-ended common-mode gain `Acm(SE) ≈ −RD / (2·RSS)`.',
      'Higher tail output resistance `RSS` (e.g., cascode current mirror) directly crushes common-mode gain and skyrockets `CMRR`.',
    ],
    keyEquation: 'RSS = (2·RSS) ∥ (2·RSS)   ⇒   Acm(SE) = −RD / (1/gm + 2·RSS)',
  },
  {
    id: 'mismatch',
    tabLabel: 'RD Mismatch & CMRR',
    title: 'How Load Mismatch (ΔRD) Creates Differential Noise (Acm→d)',
    howItWorks: [
      'In a perfectly matched pair, both drains move identically under `vcm`, so `vod = vd2 − vd1 = 0` (`Acm = 0`, `CMRR = ∞`).',
      'In real ICs, resistor tolerance (`RD` vs `RD + ΔRD`) causes `vd1` and `vd2` to shift by slightly different amounts when `icm = vcm / (1/gm + 2·RSS)` flows.',
    ],
    circuitImpact: [
      'That unequal drop converts common-mode interference directly into a differential error voltage: **`Acm(diff) ≈ −(ΔRD / (2·RSS))`**.',
      'Achieving high `CMRR = 20·log10(|Ad / Acm|)` therefore demands **both** huge `RSS` and tight on-chip matching (`ΔRD / RD ≪ 1%`).',
    ],
    keyEquation: 'CMRR(diff) ≈ (1 + 2·gm·RSS) / (ΔRD / RD)   |   CMRR(dB) = 20·log10(|Ad / Acm|)',
  },
];

interface DerivStepInfo {
  step: SmallSigStep;
  shortTitle: string;
  heading: string;
  bullets: string[];
}

const SMALL_SIG_STEPS: DerivStepInfo[] = [
  {
    step: 1,
    shortTitle: '1. Linearize (|vid| ≪ 2VOV)',
    heading: 'Small-Signal Linearization & Transconductance gm',
    bullets: [
      'Keep differential input small (`|vid| ≪ 2·VOV`) so the square-law transfer curve from The MOS Differential Pair behaves linearly around `vid = 0`.',
      'At the balanced Q-point `ID = ISS / 2`, each MOSFET has transconductance **`gm = 2·ID / VOV = ISS / VOV`**.',
      'The differential input splits equally across both gates (`vgs1 = +vid/2`, `vgs2 = −vid/2`), producing equal and opposite drain currents **`id1 = +(gm/2)·vid`** and **`id2 = −(gm/2)·vid`**.',
    ],
  },
  {
    step: 2,
    shortTitle: '2. Diff Half-Circuit (Ad)',
    heading: 'Differential Half-Circuit: Virtual AC Ground & Gain Ad',
    bullets: [
      'Because `id1 + id2 = +(gm/2)vid − (gm/2)vid = 0`, **zero AC current** flows into the tail resistance `RSS`, locking common-source Node S at **`vs = 0 V` (Virtual Ground)**.',
      'Slicing along the symmetry axis gives two identical Common-Source half-circuits, each with load `RD ∥ ro` and input `±vid/2`.',
      'Single-ended outputs are `vd1 = −(gm/2)(RD∥ro)vid` and `vd2 = +(gm/2)(RD∥ro)vid`; taking the difference yields **`Ad = vod / vid = +gm·(RD ∥ ro)`**!',
    ],
  },
  {
    step: 3,
    shortTitle: '3. CM Half-Circuit (Acm)',
    heading: 'Common-Mode Half-Circuit: Splitting RSS into 2·RSS',
    bullets: [
      'Apply identical AC noise `vcm` to both gates (`vg1 = vg2 = vcm`). By symmetry, both halves carry identical signal current `icm` downward.',
      'Rewrite the shared tail resistance as two parallel branches **`RSS = (2·RSS) ∥ (2·RSS)`** so each transistor gets its own `2·RSS` degeneration resistor.',
      'Each half-circuit is a degenerated Common-Source amplifier with gain **`Acm(SE) = vd / vcm = −RD / (1/gm + 2·RSS) ≈ −RD / (2·RSS)`**.',
    ],
  },
  {
    step: 4,
    shortTitle: '4. CMRR & Full Equations',
    heading: 'Common-Mode Rejection Ratio (CMRR) & Symbolic Formula Summary',
    bullets: [
      'For a **single-ended output**, `|Ad| = (1/2)gm·RD` and `|Acm| = RD / (1/gm + 2·RSS)`, giving **`CMRR(SE) = |Ad/Acm| = ½ + gm·RSS ≈ gm·RSS`**.',
      'For a **differential output** with load mismatch `ΔRD`, common-mode noise converts into differential error `|Acm| = ΔRD / (1/gm + 2·RSS)`, boosting CMRR by `RD / ΔRD`!',
      'All key small-signal MOS differential pair equations are summarized below (pure symbolic form).',
    ],
  },
];

/* ============================================================================
 * STEP 01: HALF-CIRCUIT DECOMPOSITION SCHEMATIC SVG (100% CONNECTED)
 * ==========================================================================*/
const SmallSignalArchitectureSvg: React.FC<{ activeBlock: SmallSigBlockId }> = ({
  activeBlock,
}) => {
  const isVG = activeBlock === 'virtualGnd';
  const isDiff = activeBlock === 'diffHalf';
  const isCm = activeBlock === 'cmHalf';
  const isMismatch = activeBlock === 'mismatch';

  return (
    <svg
      viewBox="0 0 840 318"
      className="w-full h-auto block"
      role="img"
      aria-label="Small-signal MOS differential pair showing symmetry axis, virtual AC ground at Node S, Differential Half-Circuit on top right, and Common-Mode Half-Circuit with 2 RSS on bottom right"
    >
      {/* Left Zone: Full Small-Signal Symmetric Pair */}
      <rect
        x="14"
        y="12"
        width="408"
        height="294"
        rx="12"
        fill="#ffffff"
        stroke={isVG || isMismatch ? '#4f46e5' : '#cbd5e1'}
        strokeWidth={isVG || isMismatch ? '2.4' : '1.6'}
      />
      <text x="218" y="33" textAnchor="middle" fill="#1e293b" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        FULL AC SMALL-SIGNAL MOS DIFF PAIR
      </text>

      {/* Symmetry Axis */}
      <line x1="218" y1="42" x2="218" y2="296" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="6 4" />
      <text x="218" y="56" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        SYMMETRY AXIS
      </text>

      {/* AC GND Top Rail (VDD = AC GND) */}
      <line x1="112" y1="68" x2="324" y2="68" stroke="#0f172a" strokeWidth="2.6" />
      <text x="218" y="83" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        AC GND ({renderSvgNotation('VDD = 0', 10)})
      </text>

      {/* Highlight for Mismatch RD */}
      {isMismatch && (
        <rect
          x="104"
          y="74"
          width="234"
          height="58"
          rx="8"
          fill="#fef2f2"
          stroke="#e11d48"
          strokeWidth="2"
          strokeDasharray="5 3"
        />
      )}

      {/* Left Branch: RD1 -> D1 -> M1 -> S */}
      <line x1="138" y1="68" x2="138" y2="86" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="138" cy="68" r="3.5" fill="#0f172a" />
      <rect x="128" y="86" width="20" height="36" rx="3" fill="#ffffff" stroke={isMismatch ? '#e11d48' : '#0f172a'} strokeWidth="2" />
      <text x="120" y="108" textAnchor="end" fill={isMismatch ? '#be123c' : '#0f172a'} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RD', 11.5)}
      </text>
      <line x1="138" y1="122" x2="138" y2="160" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="138" cy="138" r="4" fill="#4f46e5" />
      <line x1="138" y1="138" x2="88" y2="138" stroke="#4f46e5" strokeWidth="2.2" />
      <circle cx="83" cy="138" r="4.5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.2" />
      <text x="72" y="142" textAnchor="end" fill="#4f46e5" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vd1', 12)}
      </text>

      {/* M1 NMOS Symbol (connected: D at (138,160), G at (96,178), S at (138,196)) */}
      <line x1="96" y1="178" x2="116" y2="178" stroke="#4f46e5" strokeWidth="2.4" />
      <circle cx="91" cy="178" r="4.5" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
      <text x="80" y="182" textAnchor="end" fill="#4f46e5" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vg1', 12)}
      </text>
      <line x1="116" y1="160" x2="116" y2="196" stroke="#1e293b" strokeWidth="3" />
      <line x1="123" y1="158" x2="123" y2="198" stroke="#1e293b" strokeWidth="2.4" />
      <line x1="123" y1="164" x2="138" y2="164" stroke="#1e293b" strokeWidth="2.2" />
      <line x1="138" y1="160" x2="138" y2="164" stroke="#1e293b" strokeWidth="2.2" />
      <line x1="123" y1="192" x2="138" y2="192" stroke="#1e293b" strokeWidth="2.2" />
      {/* NMOS outward arrow on source */}
      <polygon points="136,192 128,188 128,196" fill="#1e293b" />
      <text x="150" y="182" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('M1', 12)}
      </text>
      <line x1="138" y1="192" x2="138" y2="218" stroke="#0f172a" strokeWidth="2.2" />

      {/* Right Branch: RD2 -> D2 -> M2 -> S */}
      <line x1="298" y1="68" x2="298" y2="86" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="298" cy="68" r="3.5" fill="#0f172a" />
      <rect x="288" y="86" width="20" height="36" rx="3" fill="#ffffff" stroke={isMismatch ? '#e11d48' : '#0f172a'} strokeWidth="2" />
      <text x="316" y="108" fill={isMismatch ? '#be123c' : '#0f172a'} fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {isMismatch ? renderSvgNotation('RD+ΔRD', 11) : renderSvgNotation('RD', 11.5)}
      </text>
      <line x1="298" y1="122" x2="298" y2="160" stroke="#0f172a" strokeWidth="2.2" />
      <circle cx="298" cy="138" r="4" fill="#059669" />
      <line x1="298" y1="138" x2="348" y2="138" stroke="#059669" strokeWidth="2.2" />
      <circle cx="353" cy="138" r="4.5" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
      <text x="364" y="142" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vd2', 12)}
      </text>

      {/* M2 Mirrored NMOS Symbol (D at (298,160), G at (340,178), S at (298,192)) */}
      <line x1="340" y1="178" x2="320" y2="178" stroke="#059669" strokeWidth="2.4" />
      <circle cx="345" cy="178" r="4.5" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
      <text x="356" y="182" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vg2', 12)}
      </text>
      <line x1="320" y1="160" x2="320" y2="196" stroke="#1e293b" strokeWidth="3" />
      <line x1="313" y1="158" x2="313" y2="198" stroke="#1e293b" strokeWidth="2.4" />
      <line x1="313" y1="164" x2="298" y2="164" stroke="#1e293b" strokeWidth="2.2" />
      <line x1="298" y1="160" x2="298" y2="164" stroke="#1e293b" strokeWidth="2.2" />
      <line x1="313" y1="192" x2="298" y2="192" stroke="#1e293b" strokeWidth="2.2" />
      {/* NMOS outward arrow pointing left toward source */}
      <polygon points="300,192 308,188 308,196" fill="#1e293b" />
      <text x="286" y="182" textAnchor="end" fill="#065f46" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('M2', 12)}
      </text>
      <line x1="298" y1="192" x2="298" y2="218" stroke="#0f172a" strokeWidth="2.2" />

      {/* Common Source Node S Highlight + Bus */}
      {isVG && (
        <rect x="128" y="206" width="180" height="24" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
      )}
      <line x1="138" y1="218" x2="298" y2="218" stroke={isVG ? '#d97706' : '#0f172a'} strokeWidth="2.8" />
      <circle cx="218" cy="218" r="4.5" fill={isVG ? '#d97706' : '#0f172a'} />
      <text x="178" y="212" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Node S ({renderSvgNotation('vs', 11)})
      </text>

      {/* Finite Tail Resistance RSS to AC GND */}
      <line x1="218" y1="218" x2="218" y2="236" stroke="#0f172a" strokeWidth="2.2" />
      <rect x="208" y="236" width="20" height="36" rx="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
      <text x="236" y="259" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RSS', 12)}
      </text>
      <line x1="218" y1="272" x2="218" y2="290" stroke="#0f172a" strokeWidth="2.2" />
      {/* Ground symbol */}
      <line x1="204" y1="290" x2="232" y2="290" stroke="#0f172a" strokeWidth="2.4" />
      <line x1="209" y1="295" x2="227" y2="295" stroke="#0f172a" strokeWidth="2" />
      <line x1="214" y1="300" x2="222" y2="300" stroke="#0f172a" strokeWidth="1.8" />

      {/* Connecting Split Arrows from Left Full Circuit to Right Half-Circuits */}
      <path d="M 422 115 L 456 84" fill="none" stroke="#4f46e5" strokeWidth="2.4" />
      <polygon points="462,79 450,81 456,89" fill="#4f46e5" />
      <path d="M 422 204 L 456 234" fill="none" stroke="#b91c1c" strokeWidth="2.4" />
      <polygon points="462,239 456,229 450,237" fill="#b91c1c" />

      {/* Top-Right Zone: Differential Half-Circuit */}
      <rect
        x="466"
        y="12"
        width="360"
        height="140"
        rx="12"
        fill={isDiff ? '#eef2ff' : '#f8fafc'}
        stroke={isDiff ? '#4f46e5' : '#cbd5e1'}
        strokeWidth={isDiff ? '2.6' : '1.6'}
      />
      <text x="646" y="31" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        DIFFERENTIAL HALF-CIRCUIT (S = AC GND)
      </text>

      {/* Mini Diff Half-Circuit Schematic (100% Connected) */}
      {/* Top AC GND rail */}
      <line x1="564" y1="42" x2="600" y2="42" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="582" y1="42" x2="582" y2="52" stroke="#0f172a" strokeWidth="2" />
      <rect x="574" y="52" width="16" height="26" rx="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
      <text x="600" y="69" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RD ∥ ro', 10.5)}
      </text>
      <line x1="582" y1="78" x2="582" y2="96" stroke="#0f172a" strokeWidth="2" />
      <circle cx="582" cy="87" r="3.4" fill="#4f46e5" />
      <line x1="582" y1="87" x2="646" y2="87" stroke="#4f46e5" strokeWidth="2" />
      <circle cx="650" cy="87" r="4" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
      <text x="660" y="91" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vd1 = −vod/2', 11)}
      </text>
      {/* M1 symbol */}
      <line x1="538" y1="108" x2="562" y2="108" stroke="#4f46e5" strokeWidth="2.2" />
      <circle cx="534" cy="108" r="4" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" />
      <text x="524" y="112" textAnchor="end" fill="#4f46e5" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        +{renderSvgNotation('vid/2', 11)}
      </text>
      <line x1="562" y1="95" x2="562" y2="121" stroke="#1e293b" strokeWidth="2.6" />
      <line x1="568" y1="94" x2="568" y2="122" stroke="#1e293b" strokeWidth="2" />
      <line x1="568" y1="98" x2="582" y2="98" stroke="#1e293b" strokeWidth="2" />
      <line x1="582" y1="96" x2="582" y2="98" stroke="#1e293b" strokeWidth="2" />
      <line x1="568" y1="118" x2="582" y2="118" stroke="#1e293b" strokeWidth="2" />
      <polygon points="580,118 573,115 573,121" fill="#1e293b" />
      {/* Source straight to Virtual Ground */}
      <line x1="582" y1="118" x2="582" y2="134" stroke="#d97706" strokeWidth="2.2" />
      <line x1="570" y1="134" x2="594" y2="134" stroke="#d97706" strokeWidth="2.4" />
      <line x1="574" y1="139" x2="590" y2="139" stroke="#d97706" strokeWidth="1.8" />
      <text x="602" y="138" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Virtual GND ({renderSvgNotation('Ad = gm(RD∥ro)', 10.5)})
      </text>

      {/* Bottom-Right Zone: Common-Mode Half-Circuit */}
      <rect
        x="466"
        y="166"
        width="360"
        height="140"
        rx="12"
        fill={isCm ? '#fef2f2' : '#f8fafc'}
        stroke={isCm ? '#b91c1c' : '#cbd5e1'}
        strokeWidth={isCm ? '2.6' : '1.6'}
      />
      <text x="646" y="185" textAnchor="middle" fill="#991b1b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        COMMON-MODE HALF-CIRCUIT (SPLIT 2·{renderSvgNotation('RSS', 11.5)})
      </text>

      {/* Mini CM Half-Circuit Schematic (100% Connected) */}
      <line x1="564" y1="194" x2="600" y2="194" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="582" y1="194" x2="582" y2="201" stroke="#0f172a" strokeWidth="2" />
      <rect x="574" y="201" width="16" height="22" rx="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
      <text x="598" y="215" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RD', 10.5)}
      </text>
      <line x1="582" y1="223" x2="582" y2="236" stroke="#0f172a" strokeWidth="2" />
      <circle cx="582" cy="230" r="3.4" fill="#b91c1c" />
      <line x1="582" y1="230" x2="646" y2="230" stroke="#b91c1c" strokeWidth="2" />
      <circle cx="650" cy="230" r="4" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
      <text x="660" y="234" fill="#991b1b" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vcm,out', 11)}
      </text>
      {/* M1 symbol */}
      <line x1="538" y1="246" x2="562" y2="246" stroke="#b91c1c" strokeWidth="2.2" />
      <circle cx="534" cy="246" r="4" fill="#fef2f2" stroke="#b91c1c" strokeWidth="2" />
      <text x="524" y="250" textAnchor="end" fill="#b91c1c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vcm', 11)}
      </text>
      <line x1="562" y1="235" x2="562" y2="257" stroke="#1e293b" strokeWidth="2.6" />
      <line x1="568" y1="234" x2="568" y2="258" stroke="#1e293b" strokeWidth="2" />
      <line x1="568" y1="238" x2="582" y2="238" stroke="#1e293b" strokeWidth="2" />
      <line x1="582" y1="236" x2="582" y2="238" stroke="#1e293b" strokeWidth="2" />
      <line x1="568" y1="254" x2="582" y2="254" stroke="#1e293b" strokeWidth="2" />
      <polygon points="580,254 573,251 573,257" fill="#1e293b" />
      {/* Source down through 2*RSS to AC GND */}
      <line x1="582" y1="254" x2="582" y2="264" stroke="#b91c1c" strokeWidth="2" />
      <rect x="574" y="264" width="16" height="22" rx="2.5" fill="#ffffff" stroke="#b91c1c" strokeWidth="1.8" />
      <text x="600" y="279" fill="#991b1b" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        2·{renderSvgNotation('RSS', 11)}  ({renderSvgNotation('Acm ≈ −RD / 2RSS', 10.5)})
      </text>
      <line x1="582" y1="286" x2="582" y2="294" stroke="#0f172a" strokeWidth="2" />
      <line x1="570" y1="294" x2="594" y2="294" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="574" y1="299" x2="590" y2="299" stroke="#0f172a" strokeWidth="1.8" />
    </svg>
  );
};

/* ============================================================================
 * STEP 02: 4-STEP VISUAL SMALL-SIGNAL DERIVATION DIAGRAM (100% CONNECTED)
 * ==========================================================================*/
const SmallSignalDerivationSvg: React.FC<{ step: SmallSigStep }> = ({ step }) => {
  if (step === 1) {
    return (
      <svg
        viewBox="0 0 820 260"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 1: Linearizing the MOS differential pair around vid equals 0 where vgs1 equals +vid/2, vgs2 equals -vid/2, and drain currents swing by plus or minus gm vid over 2"
      >
        <rect x="18" y="10" width="784" height="28" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.5" />
        <text x="410" y="29" textAnchor="middle" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          SMALL-SIGNAL CONDITION:  |{renderSvgNotation('vid', 12.5)}| ≪ 2·{renderSvgNotation('VOV', 12.5)}   ⇒   {renderSvgNotation('gm = 2·ID / VOV = ISS / VOV', 12.5)}
        </text>

        {/* Left Box: Gate Split */}
        <rect x="24" y="56" width="224" height="142" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="136" y="82" textAnchor="middle" fill="#312e81" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          DIFFERENTIAL INPUT
        </text>
        <rect x="42" y="98" width="188" height="32" rx="6" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.6" />
        <text x="136" y="119" textAnchor="middle" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vg1 = +vid / 2', 12.5)}
        </text>
        <rect x="42" y="140" width="188" height="32" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.6" />
        <text x="136" y="161" textAnchor="middle" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vg2 = −vid / 2', 12.5)}
        </text>

        {/* Arrow 1 */}
        <line x1="248" y1="127" x2="296" y2="127" stroke="#4f46e5" strokeWidth="3" />
        <polygon points="290,120 290,134 304,127" fill="#4f46e5" />

        {/* Center Box: Linear Current Conversion */}
        <rect x="304" y="56" width="212" height="142" rx="12" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" />
        <text x="410" y="82" textAnchor="middle" fill="#92400e" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          OPPOSITE AC CURRENTS
        </text>
        <rect x="320" y="98" width="180" height="32" rx="6" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.6" />
        <text x="410" y="119" textAnchor="middle" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('id1 = +(gm/2)·vid', 12.5)}
        </text>
        <rect x="320" y="140" width="180" height="32" rx="6" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.6" />
        <text x="410" y="161" textAnchor="middle" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('id2 = −(gm/2)·vid', 12.5)}
        </text>

        {/* Arrow 2 */}
        <line x1="516" y1="127" x2="564" y2="127" stroke="#059669" strokeWidth="3" />
        <polygon points="558,120 558,134 572,127" fill="#059669" />

        {/* Right Box: KCL at Node S */}
        <rect x="572" y="56" width="224" height="142" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
        <text x="684" y="82" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          TAIL CURRENT SUM (NODE S)
        </text>
        <rect x="590" y="98" width="188" height="34" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.6" />
        <text x="684" y="120" textAnchor="middle" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('id1 + id2 = 0 (AC)', 12.5)}
        </text>
        <text x="684" y="158" textAnchor="middle" fill="#065f46" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Zero AC drop across {renderSvgNotation('RSS', 12)}
        </text>
        <text x="684" y="178" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ⇒ {renderSvgNotation('vs = 0 V', 12)} (Virtual GND!)
        </text>

        {/* Bottom Strip */}
        <rect x="24" y="214" width="772" height="34" rx="8" fill="#0f172a" />
        <text x="410" y="236" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          CHECK:  Total Drain Currents  {renderSvgNotation('iD1 = ISS/2 + (gm/2)·vid', 12)}   &amp;   {renderSvgNotation('iD2 = ISS/2 − (gm/2)·vid', 12)}
        </text>
      </svg>
    );
  }

  if (step === 2) {
    return (
      <svg
        viewBox="0 0 820 260"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 2: Differential half-circuit hybrid-pi small-signal model showing gm vgs current source driving RD parallel ro to yield Ad equals gm times RD parallel ro"
      >
        <rect x="18" y="10" width="784" height="28" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.5" />
        <text x="410" y="29" textAnchor="middle" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          DIFFERENTIAL HALF-CIRCUIT:  SOURCE S = VIRTUAL AC GROUND  ⇒  SIMPLE CS AMPLIFIER
        </text>

        {/* Ground bus */}
        <line x1="48" y1="224" x2="772" y2="224" stroke="#0f172a" strokeWidth="2.8" />
        <text x="768" y="244" textAnchor="end" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          VIRTUAL AC GROUND (Node S = 0 V)
        </text>

        {/* Input +vid/2 at Gate G1 */}
        <circle cx="88" cy="144" r="18" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="88" y="149" textAnchor="middle" fill="#4f46e5" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('vid/2', 11)}
        </text>
        <line x1="88" y1="162" x2="88" y2="224" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="88" cy="224" r="3.8" fill="#0f172a" />
        <line x1="88" y1="126" x2="88" y2="96" stroke="#4f46e5" strokeWidth="2.4" />
        <line x1="88" y1="96" x2="210" y2="96" stroke="#4f46e5" strokeWidth="2.4" />
        <circle cx="210" cy="96" r="4" fill="#4f46e5" />
        <text x="150" y="86" textAnchor="middle" fill="#3730a3" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Gate ({renderSvgNotation('G1', 12)}) · {renderSvgNotation('ig = 0', 12)}
        </text>
        {/* vgs annotation */}
        <text x="210" y="144" textAnchor="middle" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          + {renderSvgNotation('vgs1 = +vid/2', 12)} −
        </text>
        <line x1="210" y1="166" x2="210" y2="224" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />

        {/* Dependent current source gm*vgs1 */}
        <line x1="342" y1="96" x2="342" y2="122" stroke="#0f172a" strokeWidth="2.4" />
        <polygon points="342,122 368,150 342,178 316,150" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" />
        <line x1="342" y1="134" x2="342" y2="162" stroke="#b45309" strokeWidth="2.2" />
        <polygon points="342,168 337,158 347,158" fill="#b45309" />
        <line x1="342" y1="178" x2="342" y2="224" stroke="#0f172a" strokeWidth="2.4" />
        <circle cx="342" cy="224" r="3.8" fill="#0f172a" />
        <text x="380" y="155" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('gm·vgs1', 12)}
        </text>

        {/* Top Drain Node Bus D1 */}
        <line x1="342" y1="96" x2="672" y2="96" stroke="#059669" strokeWidth="2.6" />
        <circle cx="342" cy="96" r="4" fill="#059669" />

        {/* ro branch */}
        <circle cx="486" cy="96" r="4" fill="#059669" />
        <line x1="486" y1="96" x2="486" y2="128" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="476" y="128" width="20" height="52" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="506" y="158" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ro', 12.5)}
        </text>
        <line x1="486" y1="180" x2="486" y2="224" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="486" cy="224" r="3.8" fill="#0f172a" />

        {/* RD branch */}
        <circle cx="586" cy="96" r="4" fill="#059669" />
        <line x1="586" y1="96" x2="586" y2="128" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="576" y="128" width="20" height="52" rx="3" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
        <text x="606" y="158" fill="#047857" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RD', 12.5)}
        </text>
        <line x1="586" y1="180" x2="586" y2="224" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="586" cy="224" r="3.8" fill="#0f172a" />

        {/* Output Terminal vd1 */}
        <circle cx="677" cy="96" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.6" />
        <text x="690" y="92" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vd1', 13)}
        </text>
        <text x="690" y="110" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          = −½{renderSvgNotation('gm(RD∥ro)vid', 11)}
        </text>

        {/* Differential Result Callout */}
        <rect x="642" y="138" width="162" height="66" rx="8" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.8" />
        <text x="723" y="160" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vod = vd2 − vd1', 11.5)}
        </text>
        <text x="723" y="182" textAnchor="middle" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Ad = +gm(RD∥ro)', 12.5)}
        </text>
      </svg>
    );
  }

  if (step === 3) {
    return (
      <svg
        viewBox="0 0 820 260"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 3: Common-mode half-circuit showing shared tail resistance RSS split into two parallel 2 RSS resistors yielding degenerated CS gain Acm"
      >
        <rect x="18" y="10" width="784" height="28" rx="6" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1.5" />
        <text x="410" y="29" textAnchor="middle" fill="#991b1b" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          COMMON-MODE SPLIT TRICK:  {renderSvgNotation('RSS = (2·RSS) ∥ (2·RSS)', 12.5)}   ⇒   SOURCE DEGENERATION BY 2·{renderSvgNotation('RSS', 12.5)}
        </text>

        {/* Left Box: Splitting RSS Visually */}
        <rect x="24" y="54" width="270" height="190" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.8" />
        <text x="159" y="75" textAnchor="middle" fill="#1e293b" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          EQUIVALENT TAIL SPLIT
        </text>
        {/* Single RSS */}
        <line x1="74" y1="92" x2="74" y2="112" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="64" y="112" width="20" height="44" rx="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="74" y="176" textAnchor="middle" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RSS', 12)}
        </text>
        <line x1="74" y1="156" x2="74" y2="196" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="60" y1="196" x2="88" y2="196" stroke="#0f172a" strokeWidth="2.2" />
        <text x="122" y="138" textAnchor="middle" fill="#475569" fontSize="18" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ≡
        </text>
        {/* Two parallel 2*RSS with cut line */}
        <line x1="176" y1="92" x2="246" y2="92" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="176" y1="92" x2="176" y2="112" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="166" y="112" width="20" height="44" rx="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
        <line x1="176" y1="156" x2="176" y2="196" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="162" y1="196" x2="190" y2="196" stroke="#0f172a" strokeWidth="2.2" />
        <text x="176" y="216" textAnchor="middle" fill="#991b1b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          2·{renderSvgNotation('RSS', 11.5)}
        </text>

        <line x1="211" y1="84" x2="211" y2="206" stroke="#4f46e5" strokeWidth="2" strokeDasharray="5 4" />
        <text x="211" y="232" textAnchor="middle" fill="#4338ca" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ZERO CROSS-CURRENT (CUT!)
        </text>

        <line x1="246" y1="92" x2="246" y2="112" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="236" y="112" width="20" height="44" rx="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
        <line x1="246" y1="156" x2="246" y2="196" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="232" y1="196" x2="260" y2="196" stroke="#0f172a" strokeWidth="2.2" />
        <text x="246" y="216" textAnchor="middle" fill="#991b1b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          2·{renderSvgNotation('RSS', 11.5)}
        </text>

        {/* Arrow from Split to Half-Circuit */}
        <line x1="294" y1="148" x2="334" y2="148" stroke="#b91c1c" strokeWidth="3" />
        <polygon points="328,141 328,155 342,148" fill="#b91c1c" />

        {/* Right Box: Degenerated CS Common-Mode Half-Circuit (T-model intuition) */}
        <rect x="342" y="54" width="454" height="190" rx="12" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="569" y="75" textAnchor="middle" fill="#991b1b" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          DEGENERATED CS HALF-CIRCUIT (T-MODEL VIEW)
        </text>

        {/* AC GND Top Rail */}
        <line x1="472" y1="88" x2="528" y2="88" stroke="#0f172a" strokeWidth="2.4" />
        <line x1="500" y1="88" x2="500" y2="96" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="490" y="96" width="20" height="30" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="518" y="116" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RD', 12)}
        </text>

        {/* Drain output tap */}
        <line x1="500" y1="126" x2="500" y2="146" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="500" cy="136" r="3.8" fill="#b91c1c" />
        <line x1="500" y1="136" x2="586" y2="136" stroke="#b91c1c" strokeWidth="2.2" />
        <circle cx="591" cy="136" r="4.5" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="602" y="140" fill="#991b1b" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vd(cm)', 12.5)}
        </text>

        {/* M1 NMOS symbol */}
        <line x1="422" y1="158" x2="478" y2="158" stroke="#b91c1c" strokeWidth="2.4" />
        <circle cx="417" cy="158" r="4.5" fill="#fef2f2" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="406" y="162" textAnchor="end" fill="#b91c1c" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vcm', 12.5)}
        </text>
        <line x1="478" y1="145" x2="478" y2="171" stroke="#1e293b" strokeWidth="3" />
        <line x1="485" y1="144" x2="485" y2="172" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="485" y1="148" x2="500" y2="148" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="500" y1="146" x2="500" y2="148" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="485" y1="168" x2="500" y2="168" stroke="#1e293b" strokeWidth="2.2" />
        <polygon points="498,168 491,164 491,172" fill="#1e293b" />

        {/* Source down through 2*RSS to GND */}
        <line x1="500" y1="168" x2="500" y2="180" stroke="#b91c1c" strokeWidth="2.2" />
        <rect x="490" y="180" width="20" height="32" rx="3" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="518" y="201" fill="#b91c1c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          2·{renderSvgNotation('RSS', 12)}
        </text>
        <line x1="500" y1="212" x2="500" y2="226" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="486" y1="226" x2="514" y2="226" stroke="#0f172a" strokeWidth="2.4" />
        <line x1="491" y1="231" x2="509" y2="231" stroke="#0f172a" strokeWidth="1.8" />

        {/* Formula Callout on Right */}
        <rect x="598" y="162" width="184" height="66" rx="8" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1.6" />
        <text x="690" y="183" textAnchor="middle" fill="#991b1b" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('icm = vcm / (1/gm + 2·RSS)', 10.5)}
        </text>
        <text x="690" y="206" textAnchor="middle" fill="#7f1d1d" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Acm(SE) ≈ −RD / (2·RSS)', 11.5)}
        </text>
      </svg>
    );
  }

  // Step 4: CMRR Comparison Matrix Visual
  return (
    <svg
      viewBox="0 0 820 260"
      className="w-full h-auto block"
      role="img"
      aria-label="Step 4: CMRR comparison across single-ended output, perfectly matched differential output, and differential output with RD resistor mismatch"
    >
      <rect x="18" y="10" width="784" height="28" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.5" />
      <text x="410" y="29" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        CMRR = |{renderSvgNotation('Ad / Acm', 12.5)}|   |   {renderSvgNotation('CMRR(dB) = 20·log10(|Ad / Acm|)', 12.5)}
      </text>

      {/* Card 1: Single-Ended Output */}
      <rect x="24" y="54" width="244" height="142" rx="12" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" />
      <text x="146" y="80" textAnchor="middle" fill="#92400e" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        1. SINGLE-ENDED OUTPUT
      </text>
      <text x="146" y="104" textAnchor="middle" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('|Ad| = ½·gm·RD', 11.5)}  ·  {renderSvgNotation('|Acm| ≈ RD/(2RSS)', 11)}
      </text>
      <rect x="42" y="118" width="208" height="34" rx="6" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.8" />
      <text x="146" y="140" textAnchor="middle" fill="#b45309" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('CMRR = ½ + gm·RSS', 12.5)}
      </text>
      <text x="146" y="178" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Limited solely by {renderSvgNotation('gm·RSS', 11)}
      </text>

      {/* Card 2: Ideal Differential Output */}
      <rect x="288" y="54" width="244" height="142" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
      <text x="410" y="80" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        2. IDEAL DIFF OUTPUT
      </text>
      <text x="410" y="104" textAnchor="middle" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ΔRD = 0', 11.5)}  ⇒  {renderSvgNotation('vd1(cm) = vd2(cm)', 11.5)}
      </text>
      <rect x="306" y="118" width="208" height="34" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.8" />
      <text x="410" y="140" textAnchor="middle" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Acm = 0   ⇒   CMRR = ∞', 12.5)}
      </text>
      <text x="410" y="178" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Exact subtraction cancels noise!
      </text>

      {/* Card 3: Real Mismatched Differential Output */}
      <rect x="552" y="54" width="244" height="142" rx="12" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
      <text x="674" y="80" textAnchor="middle" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        3. DIFF + {renderSvgNotation('ΔRD', 12.5)} MISMATCH
      </text>
      <text x="674" y="104" textAnchor="middle" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('|Acm| = ΔRD / (1/gm + 2RSS)', 10.5)}
      </text>
      <rect x="570" y="118" width="208" height="34" rx="6" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.8" />
      <text x="674" y="140" textAnchor="middle" fill="#4338ca" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('CMRR ≈ (2·gm·RSS)/(ΔRD/RD)', 11.5)}
      </text>
      <text x="674" y="178" textAnchor="middle" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Needs HUGE {renderSvgNotation('RSS', 11)} &amp; TINY {renderSvgNotation('ΔRD', 11)}
      </text>

      {/* Bottom Takeaway Strip */}
      <rect x="24" y="212" width="772" height="34" rx="8" fill="#0f172a" />
      <text x="410" y="234" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        DESIGN RULE:  Double {renderSvgNotation('RSS', 12)} ⇒ +6 dB CMRR   |   Halve {renderSvgNotation('ΔRD/RD', 12)} ⇒ +6 dB CMRR   |   {renderSvgNotation('Ri(diff) = ∞', 12)} (MOSFET Gates!)
      </text>
    </svg>
  );
};

/* ============================================================================
 * MAIN TOPIC 1.10 COMPONENT: SMALL-SIGNAL OPERATION OF THE MOS DIFF PAIR
 * ==========================================================================*/
export const Topic10MosDiffSmallSignal: React.FC<Topic10MosDiffSmallSignalProps> = ({
  onAskTutor,
}) => {
  const [activeBlock, setActiveBlock] = useState<SmallSigBlockId>('virtualGnd');
  const [derivStep, setDerivStep] = useState<SmallSigStep | 'lab'>(1);

  // Interactive Small-Signal & CMRR Lab State
  const [outputMode, setOutputMode] = useState<OutputMode>('differential');
  const [gmMs, setGmMs] = useState<number>(2.0); // mA/V (mS)
  const [rdKohm, setRdKohm] = useState<number>(5.0); // kΩ
  const [rssKohm, setRssKohm] = useState<number>(50.0); // kΩ
  const [mismatchPct, setMismatchPct] = useState<number>(2.0); // % ΔRD/RD

  const selectedBlockSpec =
    SMALL_SIG_BLOCKS.find((b) => b.id === activeBlock) ?? SMALL_SIG_BLOCKS[0];

  const lab = useMemo(() => {
    // Fixed realistic channel-length modulation ro = 100 kΩ so RD || ro is physical
    const roKohm = 100;
    const rdEffKohm = (rdKohm * roKohm) / (rdKohm + roKohm);

    // gm (mS) * R (kΩ) is dimensionless (V/V)
    const adDiff = gmMs * rdEffKohm;
    const adSE = 0.5 * adDiff;
    const adMag = outputMode === 'differential' ? adDiff : adSE;

    // 1/gm in kΩ = 1 / gmMs
    const invGmKohm = 1 / gmMs;
    const denomKohm = invGmKohm + 2 * rssKohm;

    // Common-mode gains
    const acmSE = rdKohm / denomKohm;
    const deltaRdKohm = (mismatchPct / 100) * rdKohm;
    // Differential common-mode-to-differential conversion gain due to ΔRD
    const acmDiff = deltaRdKohm / denomKohm;

    const acmMag = outputMode === 'differential' ? acmDiff : acmSE;

    const isIdealZeroAcm = outputMode === 'differential' && mismatchPct === 0;
    const cmrrLinear = isIdealZeroAcm
      ? Infinity
      : adMag / Math.max(1e-9, acmMag);

    const adDb = 20 * Math.log10(Math.max(1e-6, adMag));
    const acmDb = isIdealZeroAcm
      ? -Infinity
      : 20 * Math.log10(Math.max(1e-9, acmMag));
    const cmrrDb = isIdealZeroAcm
      ? Infinity
      : 20 * Math.log10(Math.max(1, cmrrLinear));

    // Time-domain waveform:
    // Clean 10 mV differential audio signal (2 cycles) + huge 200 mV 60 Hz hum (6 cycles)
    const vidAmpMv = 10; // 10 mV peak
    const vcmAmpMv = 200; // 200 mV peak common-mode hum (20x bigger than signal!)
    const sigOutAmpMv = adMag * vidAmpMv;
    const noiseOutAmpMv = acmMag * vcmAmpMv;

    const plotLeft = 46;
    const plotW = 396;
    const plotMidY = 112;
    const maxScaleMv = Math.max(120, sigOutAmpMv + noiseOutAmpMv, 1.15 * sigOutAmpMv);
    const scalePxPerMv = 74 / maxScaleMv;

    const ptsClean: string[] = [];
    const ptsTotal: string[] = [];
    const ptsNoise: string[] = [];
    const samples = 140;

    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const x = plotLeft + t * plotW;
      const sigVal = sigOutAmpMv * Math.sin(2 * Math.PI * 2 * t);
      const noiseVal = noiseOutAmpMv * Math.sin(2 * Math.PI * 7 * t);
      const totalVal = sigVal + noiseVal;

      const yClean = plotMidY - sigVal * scalePxPerMv;
      const yTotal = plotMidY - totalVal * scalePxPerMv;
      const yNoise = plotMidY - noiseVal * scalePxPerMv;

      ptsClean.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yClean.toFixed(1)}`);
      ptsTotal.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yTotal.toFixed(1)}`);
      ptsNoise.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yNoise.toFixed(1)}`);
    }

    const snrRatio = isIdealZeroAcm
      ? Infinity
      : sigOutAmpMv / Math.max(1e-6, noiseOutAmpMv);

    // Bar heights for right-side dB meter (0 to 100 dB scale)
    const adBarPct = Math.min(100, Math.max(4, (adDb / 50) * 100));
    const cmrrBarPct = isIdealZeroAcm
      ? 100
      : Math.min(100, Math.max(6, (cmrrDb / 110) * 100));

    // Dynamic explanation tailored to current settings
    let qualityLabel = 'High Rejection — Clean Output';
    let qualityTone: 'good' | 'warn' | 'bad' = 'good';
    let observeNote = '';

    if (isIdealZeroAcm) {
      qualityLabel = 'Ideal Symmetry (CMRR = ∞ dB)';
      qualityTone = 'good';
      observeNote =
        'With ΔRD = 0% in differential mode, both drains experience the exact same common-mode ripple, so subtracting vd2 − vd1 erases the 200 mV hum completely—even though the hum is 20× larger than the 10 mV signal!';
    } else if (outputMode === 'singleEnded' && cmrrDb < 38) {
      qualityLabel = 'Heavy Common-Mode Leakage (Single-Ended)';
      qualityTone = 'bad';
      observeNote = `In single-ended output mode, common-mode ripple is NOT subtracted out—it is only attenuated by gm·RSS (${cmrrDb.toFixed(1)} dB). Notice the 7× faster hum visibly distorting the green output waveform! Raise RSS or switch to Differential Output to suppress it.`;
    } else if (cmrrDb < 50) {
      qualityLabel = 'Moderate CMRR — Visible Hum Ripple';
      qualityTone = 'warn';
      observeNote = `At CMRR = ${cmrrDb.toFixed(1)} dB, the 200 mV common-mode interference leaks ${noiseOutAmpMv.toFixed(1)} mV into the output. Try increasing tail resistance RSS (stiffer current source) or shrinking resistor mismatch ΔRD/RD toward 0.5% to watch the hum flatten out.`;
    } else {
      qualityLabel = 'Strong IC Rejection (CMRR ≥ 50 dB)';
      qualityTone = 'good';
      observeNote = `Differential subtraction plus a high tail resistance RSS = ${rssKohm.toFixed(0)} kΩ suppresses the 200 mV hum down to just ${noiseOutAmpMv.toFixed(2)} mV (${cmrrDb.toFixed(1)} dB CMRR), keeping the output wave nearly indistinguishable from the ideal dashed sine.`;
    }

    return {
      roKohm,
      rdEffKohm,
      adDiff,
      adSE,
      adMag,
      acmMag,
      adDb,
      acmDb,
      cmrrLinear,
      cmrrDb,
      isIdealZeroAcm,
      sigOutAmpMv,
      noiseOutAmpMv,
      snrRatio,
      pathClean: ptsClean.join(' '),
      pathTotal: ptsTotal.join(' '),
      pathNoise: ptsNoise.join(' '),
      adBarPct,
      cmrrBarPct,
      qualityLabel,
      qualityTone,
      observeNote,
    };
  }, [outputMode, gmMs, rdKohm, rssKohm, mismatchPct]);

  const applyPreset = (
    preset: 'ideal' | 'realIc' | 'weakTail' | 'singleEndedLeak'
  ) => {
    if (preset === 'ideal') {
      setOutputMode('differential');
      setGmMs(2.0);
      setRdKohm(5.0);
      setRssKohm(50);
      setMismatchPct(0);
    } else if (preset === 'realIc') {
      setOutputMode('differential');
      setGmMs(2.5);
      setRdKohm(5.0);
      setRssKohm(100);
      setMismatchPct(1.5);
    } else if (preset === 'weakTail') {
      setOutputMode('differential');
      setGmMs(1.5);
      setRdKohm(5.0);
      setRssKohm(10);
      setMismatchPct(6.0);
    } else {
      setOutputMode('singleEnded');
      setGmMs(1.5);
      setRdKohm(5.0);
      setRssKohm(15);
      setMismatchPct(2.0);
    }
  };

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102a4c] tracking-tight">
            1.10 Small-Signal Operation of the MOS Differential Pair
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            Master the <strong className="text-slate-900">Half-Circuit Technique</strong> for small differential inputs (<MathFormula formula="|vid| ≪ 2·VOV" />): see why Node S becomes a virtual AC ground, derive differential gain <MathFormula formula="Ad = gm(RD ∥ ro)" />, split <MathFormula formula="RSS" /> into <MathFormula formula="2·RSS" /> for common-mode gain <MathFormula formula="Acm" />, and quantify real-world <MathFormula formula="CMRR" /> under resistor mismatch.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Explain why Node S acts as a virtual AC ground for differential signals, and why RSS splits into 2·RSS in the common-mode half-circuit of a MOS differential pair.'
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#102a4c] bg-[#eef3f9] border border-[#c5d4e8] hover:bg-[#e1ebf7] rounded transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
        >
          ECA Help
        </button>
      </div>

      {/* ==================== OVERVIEW ==================== */}
      <section className="bg-white rounded border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            Overview: Differential and Common-Mode Decomposition
          </h3>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-snug">
              <li>
                <strong>Differential Component (<MathFormula formula="vid" />):</strong> The desired signal difference <MathFormula formula="vid = vg1 − vg2" />, applied symmetrically as <MathFormula formula="+vid/2" /> and <MathFormula formula="−vid/2" />.
              </li>
              <li>
                <strong>Common-Mode Component (<MathFormula formula="vcm" />):</strong> The shared average <MathFormula formula="vcm = ½(vg1 + vg2)" /> (e.g., 50/60 Hz hum or supply drift), hitting both gates identically.
              </li>
              <li>
                <strong>Total Linear Output:</strong> By superposition, <MathFormula formula="vo = Ad·vid + Acm·vcm" />, and amplifier quality is measured by <MathFormula formula="CMRR = 20·log10(|Ad / Acm|)" />.
              </li>
            </ul>

            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
              <span className="px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-900">
                <MathFormula formula="vg1 = vcm + vid/2" />
              </span>
              <span className="text-slate-400 font-bold">&amp;</span>
              <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900">
                <MathFormula formula="vg2 = vcm − vid/2" />
              </span>
              <span className="text-indigo-500 font-bold">⇒</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-900">
                <MathFormula formula="vo = Ad·vid + Acm·vcm" />
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <div className="text-[11px] font-mono font-bold text-slate-700 uppercase">
              Why the Half-Circuit Shortcut Works
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-snug">
              <li>
                <strong>Differential Mode:</strong> Opposite swings cancel at Node S → slice with <strong>Node S grounded</strong> (<MathFormula formula="vs = 0" />).
              </li>
              <li>
                <strong>Common Mode:</strong> Identical swings carry zero cross-current → split <MathFormula formula="RSS" /> into <strong>two <MathFormula formula="2·RSS" /></strong> branches and slice!
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 01: HALF-CIRCUIT ARCHITECTURE & INTERACTIVE BLOCK INSPECTOR
       * ==================================================================*/}
      <section
        id="t110-step1"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            1. Circuit Diagram: Differential and Common-Mode Half-Circuits
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Click any mechanism below the schematic to highlight its region on the circuit and inspect its small-signal rule.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Full-Width Projector-Clear Schematic */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <SmallSignalArchitectureSvg activeBlock={activeBlock} />
            </div>
          </div>

          {/* Interactive Block Tabs Directly Below Schematic */}
          <div className="space-y-3">
            <div
              className="grid grid-cols-2 lg:grid-cols-4 gap-2"
              role="tablist"
              aria-label="Inspect MOS Differential Small-Signal blocks"
            >
              {SMALL_SIG_BLOCKS.map((block) => {
                const active = activeBlock === block.id;
                return (
                  <button
                    key={block.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveBlock(block.id)}
                    className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap truncate ${
                      active
                        ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                    }`}
                  >
                    {block.tabLabel}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-indigo-200 bg-indigo-50/25 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm sm:text-base font-bold text-slate-900">
                  {formatProseNotation(selectedBlockSpec.title, 't10-bt')}
                </h4>
                <MathFormula
                  formula={selectedBlockSpec.keyEquation}
                  className="text-xs sm:text-sm font-bold text-indigo-800"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-amber-800 uppercase">
                    Physical Mechanism
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-snug">
                    {selectedBlockSpec.howItWorks.map((pt) => (
                      <li key={pt}>
                        <RichMathText text={pt} inline />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-indigo-800 uppercase">
                    Gain &amp; Design Impact
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 leading-snug">
                    {selectedBlockSpec.circuitImpact.map((pt) => (
                      <li key={pt}>
                        <RichMathText text={pt} inline />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Golden Laws */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-indigo-800 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                LAW 1 · VIRTUAL GROUND GAIN
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  Differential output restores full CS gain: <MathFormula formula="Ad = gm(RD ∥ ro)" />.
                </li>
                <li>
                  Single-ended output (<MathFormula formula="vd1" /> or <MathFormula formula="vd2" />) loses exactly half (<span className="font-mono font-semibold text-slate-900">−6 dB</span>).
                </li>
                <li>
                  MOSFET gate input resistance is <MathFormula formula="Rid = ∞" /> at low/mid frequencies.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-rose-800 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                LAW 2 · 2·RSS DEGENERATION
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  Each half sees <MathFormula formula="2·RSS" /> in its source, NOT <MathFormula formula="RSS" />!
                </li>
                <li>
                  Single-ended common-mode gain drops to <MathFormula formula="Acm(SE) ≈ −RD / (2·RSS)" />.
                </li>
                <li>
                  Ideal <MathFormula formula="RSS → ∞" /> forces <MathFormula formula="Acm → 0" />.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/45 p-4 space-y-2">
              <div className="text-[11px] font-mono font-bold text-emerald-800 inline-flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                LAW 3 · MISMATCH SETS REAL CMRR
              </div>
              <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-snug">
                <li>
                  Differential output cancels <MathFormula formula="vcm" /> only as well as <MathFormula formula="RD1, RD2" /> match.
                </li>
                <li>
                  Load mismatch <MathFormula formula="ΔRD" /> creates <MathFormula formula="CMRR ≈ (2·gm·RSS) / (ΔRD/RD)" />.
                </li>
                <li>
                  Common-centroid IC layout keeps <MathFormula formula="ΔRD/RD < 1%" />.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: 4-STEP SMALL-SIGNAL DERIVATION & SYMBOLIC EQUATIONS
       * ==================================================================*/}
      <section
        id="t110-step2"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Small-Signal Derivations: Differential Gain, Common-Mode Gain, and CMRR
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Step through each stage from small-signal linearization to the complete symbolic equations for both single-ended and differential outputs, or switch to the{' '}
            <strong className="font-semibold text-slate-800">Laboratory Exercise</strong> tab.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-mono font-bold text-indigo-900 inline-flex items-center gap-1.5">
                {derivStep === 'lab' ? (
                  <>
                    <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                    LABORATORY EXERCISE · DIFFERENTIAL GAIN, TAIL RESISTANCE &amp; CMRR
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {derivStep} OF 4 · {SMALL_SIG_STEPS[derivStep - 1].shortTitle.toUpperCase()}
                  </>
                )}
              </div>
              {derivStep !== 'lab' && (
                <button
                  type="button"
                  onClick={() =>
                    setDerivStep((prev) =>
                      prev === 'lab' || prev === 4 ? 1 : ((prev + 1) as SmallSigStep)
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {derivStep === 4 ? 'Replay 1 → 4' : `Next Step (${derivStep + 1}/4)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 5-Tab Switcher (4 Derivation Steps + Laboratory Exercise) */}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2"
              role="tablist"
              aria-label="Step through MOS differential pair small-signal derivation or open Laboratory Exercise"
            >
              {SMALL_SIG_STEPS.map((item) => {
                const isActive = derivStep === item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setDerivStep(item.step)}
                    className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center ${
                      isActive
                        ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                        : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                    }`}
                  >
                    {item.shortTitle}
                  </button>
                );
              })}

              <button
                type="button"
                role="tab"
                aria-selected={derivStep === 'lab'}
                onClick={() => setDerivStep('lab')}
                className={`col-span-2 sm:col-span-1 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center inline-flex items-center justify-center gap-1.5 ${
                  derivStep === 'lab'
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                Laboratory Exercise
              </button>
            </div>

            {derivStep !== 'lab' ? (
              <>
                {/* Full-Width Projector-Clear Derivation Diagram */}
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <SmallSignalDerivationSvg step={derivStep} />
                  </div>
                </div>

                {/* Active Step's Matching Derivation Card */}
            {SMALL_SIG_STEPS.filter((item) => item.step === derivStep).map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-white border border-indigo-200 p-4 space-y-3"
              >
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  Step {item.step} — {formatProseNotation(item.heading, `t10-h-${item.step}`)}
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-800 leading-snug">
                  {item.bullets.map((pt) => (
                    <li key={pt}>
                      <RichMathText text={pt} inline />
                    </li>
                  ))}
                </ul>

                {/* Step 4: Dedicated Per-Parameter Derivations (Topic 1.5 AC Analysis Style) */}
                {derivStep === 4 && (
                  <div className="pt-3 border-t border-slate-200 space-y-4">
                    {/* Derivation 1: Differential Gain */}
                    <DerivationBoard
                      heading="1. Differential Voltage Gain Derivation — Ad and Ad(SE)"
                      subtitle="Applying the differential half-circuit around the virtual ground at the common source node"
                      steps={[
                        {
                          label: 'Apply anti-symmetric inputs',
                          equation: <Eq expr="vg1 = +vid / 2   ,   vg2 = −vid / 2" />,
                          supportTitle: 'Why the source node S is a virtual ground',
                          supportNote: 'Equal and opposite current changes (+id and −id) cancel at node S, so vs = 0.',
                        },
                        {
                          label: 'Find drain voltages of M1 and M2',
                          equation: (
                            <Eq expr="vd1 = −gm·(RD ∥ ro)·(+vid/2)   ,   vd2 = +gm·(RD ∥ ro)·(vid/2)" />
                          ),
                          supportTitle: 'Each half is a simple CS amplifier',
                          supportEquations: [
                            <span key="a" className="inline-flex items-center">
                              <Eq expr="gm = " />
                              <Frac compact num={<Eq expr="2·ID" />} den={<Eq expr="VOV" />} />
                              <Eq expr=" = " />
                              <Frac compact num={<Eq expr="ISS" />} den={<Eq expr="VOV" />} />
                            </span>,
                          ],
                        },
                        {
                          label: 'Single-ended differential gain Ad(SE)',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="Ad(SE) = " />
                              <Frac num={<Eq expr="vd1" />} den={<Eq expr="vid" />} />
                              <Eq expr=" = −½·gm·(RD ∥ ro)   ,   " />
                              <Frac num={<Eq expr="vd2" />} den={<Eq expr="vid" />} />
                              <Eq expr=" = +½·gm·(RD ∥ ro)" />
                            </span>
                          ),
                          supportTitle: 'Half-gain penalty',
                          supportNote: 'Taking output from only one drain discards half of the differential swing.',
                        },
                        {
                          label: 'Differential output gain Ad = vod / vid',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="Ad = " />
                              <Frac num={<Eq expr="vd2 − vd1" />} den={<Eq expr="vid" />} />
                              <Eq expr=" = " />
                              <Frac num={<Eq expr="gm·(RD ∥ ro)·vid" />} den={<Eq expr="vid" />} />
                              <Eq expr=" = gm·(RD ∥ ro)" />
                            </span>
                          ),
                          supportTitle: 'Full CS gain magnitude',
                          supportNote: 'Subtracting vd2 − vd1 doubles the signal back to full gm·(RD ∥ ro).',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <Eq expr="Ad = gm·(RD ∥ ro)" />
                          </EqBox>
                          <EqBox variant="final">
                            <Eq expr="Ad(SE) = ±½·gm·(RD ∥ ro)" />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          Taking a balanced differential output gives the exact same voltage gain as a single common-source stage, while automatically suppressing common-mode supply and interference noise.
                        </p>
                      }
                    />

                    {/* Derivation 2: Common-Mode Gain */}
                    <DerivationBoard
                      heading="2. Common-Mode Gain Derivation — Acm(SE)"
                      subtitle="Splitting tail resistance RSS symmetrically into two parallel 2·RSS half-circuits"
                      steps={[
                        {
                          label: 'Apply equal inputs vg1 = vg2 = vicm',
                          equation: <Eq expr="vs = 2·id·RSS = id·(2·RSS)" />,
                          supportTitle: 'Why RSS doubles in each half-circuit',
                          supportNote: 'Two identical parallel resistors of 2·RSS combine back to RSS.',
                        },
                        {
                          label: 'Analyze one source-degenerated CS half-circuit',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="vicm = vgs + id·(2·RSS) = id·(" />
                              <Frac num={<Eq expr="1" />} den={<Eq expr="gm" />} />
                              <Eq expr=" + 2·RSS)" />
                            </span>
                          ),
                          supportTitle: 'Using vgs = id / gm',
                          supportNote: 'Negative feedback through 2·RSS strongly suppresses common-mode current id.',
                        },
                        {
                          label: 'Solve for single-ended output vd1 = −id·RD',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="Acm(SE) = " />
                              <Frac num={<Eq expr="vd1" />} den={<Eq expr="vicm" />} />
                              <Eq expr=" = −" />
                              <Frac num={<Eq expr="RD" />} den={<Eq expr="1/gm + 2·RSS" />} />
                            </span>
                          ),
                          supportTitle: 'Ideal differential output',
                          supportNote: 'If RD1 = RD2 exactly, vd2 − vd1 = 0 so Acm(diff) = 0.',
                        },
                      ]}
                      finalExpression={
                        <EqBox variant="final">
                          <span className="inline-flex items-center">
                            <Eq expr="Acm(SE) = −" />
                            <Frac num={<Eq expr="RD" />} den={<Eq expr="1/gm + 2·RSS" />} />
                          </span>
                        </EqBox>
                      }
                      physicalInterpretation={
                        <p>
                          A large tail resistance <MathFormula formula="RSS" /> keeps the common-mode current tiny. An ideal current source (<MathFormula formula="RSS → ∞" />) drives <MathFormula formula="Acm(SE) → 0" />.
                        </p>
                      }
                    />

                    {/* Derivation 3: CMRR */}
                    <DerivationBoard
                      heading="3. Common-Mode Rejection Ratio Derivation — CMRR"
                      subtitle="Comparing desired differential gain to unwanted common-mode gain"
                      steps={[
                        {
                          label: 'Single-ended CMRR definition (ro neglected)',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="CMRR(SE) = " />
                              <Frac num={<Eq expr="|Ad(SE)|" />} den={<Eq expr="|Acm(SE)|" />} />
                              <Eq expr=" = " />
                              <Frac num={<Eq expr="½·gm·RD" />} den={<Eq expr="RD / (1/gm + 2·RSS)" />} />
                            </span>
                          ),
                          supportTitle: 'Substitute Ad(SE) and Acm(SE)',
                          supportNote: 'RD cancels from numerator and denominator.',
                        },
                        {
                          label: 'Simplify single-ended CMRR',
                          equation: <Eq expr="CMRR(SE) = ½·(1 + 2·gm·RSS) = ½ + gm·RSS ≈ gm·RSS" />,
                          supportTitle: 'Strong tail scaling',
                          supportNote: 'Higher gm and larger RSS both improve rejection linearly.',
                        },
                        {
                          label: 'Differential output CMRR with load mismatch ΔRD',
                          equation: (
                            <span className="inline-flex items-center font-serif text-[16.5px] sm:text-[18px] text-slate-900">
                              <Eq expr="Acm(diff) = " />
                              <Frac num={<Eq expr="ΔRD" />} den={<Eq expr="1/gm + 2·RSS" />} />
                              <Eq expr="  ⇒  CMRR(diff) ≈ " />
                              <Frac num={<Eq expr="1 + 2·gm·RSS" />} den={<Eq expr="ΔRD / RD" />} />
                            </span>
                          ),
                          supportTitle: 'Real-world finite rejection',
                          supportNote: 'A small resistor mismatch ΔRD converts common-mode current into a differential error.',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <Eq expr="CMRR(SE) = ½ + gm·RSS ≈ gm·RSS" />
                          </EqBox>
                          <EqBox variant="final">
                            <span className="inline-flex items-center">
                              <Eq expr="CMRR(diff) ≈ " />
                              <Frac num={<Eq expr="1 + 2·gm·RSS" />} den={<Eq expr="ΔRD / RD" />} />
                            </span>
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          Taking a differential output boosts CMRR dramatically—typically by <MathFormula formula="RD / ΔRD" /> (e.g., <MathFormula formula="100×" /> or <MathFormula formula="+40 dB" /> for 1% matched loads)—turning tiny 60 Hz hum rejection into true precision performance.
                        </p>
                      }
                    />

                    {/* Derivation 4: Input and Differential Output Resistances */}
                    <DerivationBoard
                      heading="4. Input & Output Resistance — Rid, Ricm, and Rod"
                      subtitle="Evaluating terminal impedances of the symmetrical MOS differential pair"
                      steps={[
                        {
                          label: 'Differential and common-mode input resistances',
                          equation: <Eq expr="Rid = ∞   ,   Ricm = ∞" />,
                          supportTitle: 'Insulated MOS gates',
                          supportNote: 'Zero low-frequency gate current means no loading on the driving source.',
                        },
                        {
                          label: 'Differential output resistance Rod across drains',
                          equation: <Eq expr="Rod = Ro1 + Ro2 = (RD ∥ ro) + (RD ∥ ro) = 2·(RD ∥ ro)" />,
                          supportTitle: 'Series combination across D1–D2',
                          supportNote: 'With vid = 0, each drain looks to AC ground through RD ∥ ro.',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <Eq expr="Rid = Ricm = ∞" />
                          </EqBox>
                          <EqBox variant="final">
                            <Eq expr="Rod = 2·(RD ∥ ro)" />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          Infinite input resistance makes MOSFET differential pairs ideal front-ends for high-impedance sensors and op-amp inputs, while the two drain nodes add in series for differential output impedance.
                        </p>
                      }
                    />

                    {/* Quick Formula Summary */}
                    <div className="space-y-2 pt-1">
                      <div className="text-sm font-bold text-slate-900">
                        Quick Formula Summary (Derived Above)
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs sm:text-sm">
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">Transconductance</span>
                          <MathFormula formula="gm = 2·ID / VOV = ISS / VOV" className="font-bold text-indigo-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">Diff Voltage Gain (Diff Out)</span>
                          <MathFormula formula="Ad = vod / vid = gm · (RD ∥ ro)" className="font-bold text-emerald-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">Diff Gain (Single-Ended Out)</span>
                          <MathFormula formula="Ad(SE) = ± ½ · gm · (RD ∥ ro)" className="font-bold text-indigo-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">CM Gain (Single-Ended Out)</span>
                          <MathFormula formula="Acm(SE) = −RD / (1/gm + 2·RSS)" className="font-bold text-rose-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">CMRR (Single-Ended Out)</span>
                          <MathFormula formula="CMRR(SE) = ½ + gm·RSS ≈ gm·RSS" className="font-bold text-amber-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">CMRR (Diff Out, ΔRD Mismatch)</span>
                          <MathFormula formula="CMRR(diff) ≈ (1 + 2·gm·RSS) / (ΔRD/RD)" className="font-bold text-emerald-700" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">Diff Output Resistance</span>
                          <MathFormula formula="Rod = 2 · (RD ∥ ro)" className="font-bold text-slate-800" />
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-700">Input Resistance (MOS Gates)</span>
                          <MathFormula formula="Rid = ∞   |   Ricm = ∞" className="font-bold text-indigo-700" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
              </>
            ) : (
              <div
                id="t110-step3"
                className="rounded-xl bg-white border border-slate-200 overflow-hidden scroll-mt-20"
              >
                <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: Differential Gain, Tail Resistance, and CMRR
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Inject a <MathFormula formula="10 mV" /> desired differential signal with a <MathFormula formula="200 mV" /> common-mode interference component and observe how <MathFormula formula="RSS" />, <MathFormula formula="ΔRD/RD" />, and output mode affect common-mode rejection.
                  </p>
                </div>

                <div className="p-4 sm:p-5 space-y-5">
          {/* Live Telemetry Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5">
              <div className="text-[11px] font-mono font-semibold text-indigo-700">
                DIFF GAIN |<MathFormula formula="Ad" />|
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-indigo-900 tabular-nums">
                {lab.adMag.toFixed(2)} V/V
              </div>
              <div className="text-xs font-mono text-indigo-700/90 tabular-nums">
                {lab.adDb.toFixed(1)} dB · {outputMode === 'differential' ? 'Diff Out' : 'Single-Ended'}
              </div>
            </div>

            <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5">
              <div className="text-[11px] font-mono font-semibold text-rose-700">
                CM GAIN |<MathFormula formula="Acm" />|
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-rose-900 tabular-nums">
                {lab.isIdealZeroAcm ? '0.0000' : lab.acmMag.toFixed(4)} V/V
              </div>
              <div className="text-xs font-mono text-rose-700/90 tabular-nums">
                {lab.isIdealZeroAcm ? '−∞ dB (Exact Cancel)' : `${lab.acmDb.toFixed(1)} dB`}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
              <div className="text-[11px] font-mono font-semibold text-emerald-700">
                REJECTION <MathFormula formula="CMRR" />
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-emerald-900 tabular-nums">
                {lab.isIdealZeroAcm ? '∞ dB' : `${lab.cmrrDb.toFixed(1)} dB`}
              </div>
              <div className="text-xs font-mono text-emerald-700/90 tabular-nums">
                {lab.isIdealZeroAcm
                  ? 'Ideal Matched Pair'
                  : `${lab.cmrrLinear >= 1000 ? `${(lab.cmrrLinear / 1000).toFixed(1)}k` : lab.cmrrLinear.toFixed(0)} V/V ratio`}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[11px] font-mono font-semibold text-slate-600">
                OUTPUT HUM LEAK
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-slate-900 tabular-nums">
                {lab.noiseOutAmpMv.toFixed(2)} mV
              </div>
              <div className="text-xs font-mono text-slate-600 tabular-nums">
                vs {lab.sigOutAmpMv.toFixed(1)} mV desired signal
              </div>
            </div>
          </div>

          {/* Live Scope + CMRR Bar Meter SVG */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex flex-wrap items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-600" />
                <span>
                  LIVE OUTPUT WAVEFORM:{' '}
                  <RichMathText text="vo(t) = Ad·vid + Acm·vcm" />
                </span>
              </span>
              <div className="inline-flex items-center gap-1.5 font-mono font-semibold text-xs">
                {lab.qualityTone === 'good' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle
                    className={`w-3.5 h-3.5 shrink-0 ${
                      lab.qualityTone === 'bad' ? 'text-rose-600' : 'text-amber-600'
                    }`}
                  />
                )}
                <span
                  className={
                    lab.qualityTone === 'good'
                      ? 'text-emerald-700'
                      : lab.qualityTone === 'bad'
                        ? 'text-rose-700'
                        : 'text-amber-700'
                  }
                >
                  {lab.qualityLabel}
                </span>
              </div>
            </div>

            <svg
              viewBox="0 0 680 226"
              className="w-full max-h-[260px] h-auto block mx-auto"
              role="img"
              aria-label="Live oscilloscope plot comparing ideal amplified differential output against actual output with leaked common-mode hum, alongside CMRR dB meter"
            >
              {/* Scope Grid */}
              <rect x="46" y="24" width="396" height="176" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
              <line x1="46" y1="68" x2="442" y2="68" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 3" />
              <line x1="46" y1="112" x2="442" y2="112" stroke="#64748b" strokeWidth="1.4" />
              <line x1="46" y1="156" x2="442" y2="156" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 3" />

              <text x="38" y="116" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                0 V
              </text>
              <text x="54" y="39" fill="#4f46e5" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Dashed: Clean {renderSvgNotation('Ad·vid', 10)}
              </text>
              <text x="206" y="39" fill="#059669" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Solid: Actual {renderSvgNotation('vo(t)', 10)}
              </text>
              <text x="348" y="39" fill="#e11d48" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Red: Hum Leak
              </text>

              {/* Leaked Common-Mode Hum Trace */}
              <path d={lab.pathNoise} fill="none" stroke="#f43f5e" strokeWidth="1.6" opacity="0.65" />

              {/* Ideal Clean Differential Output Trace */}
              <path
                d={lab.pathClean}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />

              {/* Actual Total Output Trace */}
              <path
                d={lab.pathTotal}
                fill="none"
                stroke="#059669"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />

              <text x="442" y="216" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                Input Test: 10 mV {renderSvgNotation('vid', 9.5)} + 200 mV {renderSvgNotation('vcm', 9.5)} Hum →
              </text>

              {/* Divider to Right-Side Live dB Meter */}
              <line x1="468" y1="18" x2="468" y2="208" stroke="#cbd5e1" strokeWidth="1.4" strokeDasharray="4 4" />

              <text x="574" y="24" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                GAIN &amp; CMRR METER
              </text>

              {/* Ad Bar */}
              <rect x="498" y="44" width="60" height="124" rx="6" fill="#e2e8f0" />
              <rect
                x="498"
                y={44 + (1 - lab.adBarPct / 100) * 124}
                width="60"
                height={Math.max(4, (lab.adBarPct / 100) * 124)}
                rx="6"
                fill="#4f46e5"
              />
              <text x="528" y="186" textAnchor="middle" fill="#3730a3" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                |{renderSvgNotation('Ad', 11.5)}|
              </text>
              <text x="528" y="203" textAnchor="middle" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {lab.adDb.toFixed(1)} dB
              </text>

              {/* CMRR Bar */}
              <rect x="588" y="44" width="60" height="124" rx="6" fill="#e2e8f0" />
              <rect
                x="588"
                y={44 + (1 - lab.cmrrBarPct / 100) * 124}
                width="60"
                height={Math.max(4, (lab.cmrrBarPct / 100) * 124)}
                rx="6"
                fill={
                  lab.qualityTone === 'good'
                    ? '#059669'
                    : lab.qualityTone === 'warn'
                      ? '#d97706'
                      : '#e11d48'
                }
              />
              <text x="618" y="186" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                CMRR
              </text>
              <text x="618" y="203" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {lab.isIdealZeroAcm ? '∞ dB' : `${lab.cmrrDb.toFixed(1)} dB`}
              </text>
            </svg>
          </div>

          {/* Interactive Controls Directly Below Plot */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 sm:p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-indigo-200/60">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                  OUTPUT MODE:
                </div>
                <div
                  className="inline-flex items-center gap-1 p-0.5 bg-white border border-indigo-200 rounded-lg"
                  role="tablist"
                  aria-label="Choose differential or single-ended output"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={outputMode === 'differential'}
                    onClick={() => setOutputMode('differential')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      outputMode === 'differential'
                        ? 'bg-[#1e3a5f] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Differential (vD2 − vD1)
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={outputMode === 'singleEnded'}
                    onClick={() => setOutputMode('singleEnded')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      outputMode === 'singleEnded'
                        ? 'bg-[#1e3a5f] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Single-Ended (vD2)
                  </button>
                </div>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-white border border-indigo-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => applyPreset('ideal')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Ideal Matched
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('realIc')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Real IC (1.5% ΔRD)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('weakTail')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Weak Tail RSS
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('singleEndedLeak')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Single-Ended Leak
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t110-gm">
                    Transconductance <MathFormula formula="gm" />
                  </label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">
                    {gmMs.toFixed(1)} mA/V
                  </span>
                </div>
                <input
                  id="t110-gm"
                  type="range"
                  min={0.5}
                  max={5.0}
                  step={0.1}
                  value={gmMs}
                  onChange={(e) => setGmMs(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t110-rd">
                    Drain Load <MathFormula formula="RD" />
                  </label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">
                    {rdKohm.toFixed(1)} kΩ
                  </span>
                </div>
                <input
                  id="t110-rd"
                  type="range"
                  min={1.0}
                  max={10.0}
                  step={0.5}
                  value={rdKohm}
                  onChange={(e) => setRdKohm(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t110-rss">
                    Tail Resistance <MathFormula formula="RSS" />
                  </label>
                  <span className="font-mono font-bold text-rose-700 tabular-nums">
                    {rssKohm.toFixed(0)} kΩ
                  </span>
                </div>
                <input
                  id="t110-rss"
                  type="range"
                  min={5}
                  max={200}
                  step={5}
                  value={rssKohm}
                  onChange={(e) => setRssKohm(parseFloat(e.target.value))}
                  className="w-full accent-rose-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t110-mismatch">
                    Load Mismatch <MathFormula formula="ΔRD/RD" />
                  </label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">
                    {mismatchPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  id="t110-mismatch"
                  type="range"
                  min={0}
                  max={10}
                  step={0.5}
                  value={mismatchPct}
                  onChange={(e) => setMismatchPct(parseFloat(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>

            {/* Live Explanation & What to Observe Callout */}
            <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <span className="font-mono font-bold text-indigo-700 mr-1.5">
                WHAT TO OBSERVE:
              </span>
              {lab.observeNote}
            </div>
          </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
