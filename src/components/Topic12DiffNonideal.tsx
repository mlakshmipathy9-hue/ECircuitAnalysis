import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  SlidersHorizontal,
} from 'lucide-react';
import { MathFormula, RichMathText, formatProseNotation, renderSvgNotation } from './MathFormula';
import { DerivationBoard, EqBox, KatexExpr } from './DerivationBoard';

interface Topic12DiffNonidealProps {
  onAskTutor: (prompt: string) => void;
}

type NonidealBlockId = 'mosVos' | 'bjtVos' | 'biasCurr' | 'outputVos' | 'outputErr';
type NonidealStep = 1 | 2 | 3 | 4;
type DeviceFamily = 'bjt' | 'mos';

interface BlockSpec {
  id: NonidealBlockId;
  tabLabel: string;
  explanation: string;
  equations: string[];
}

const NONIDEAL_BLOCKS: BlockSpec[] = [
  {
    id: 'mosVos',
    tabLabel: 'MOS Offset Voltage (VOS)',
    explanation:
      'Suppose both gate inputs of a MOS differential pair are 0 V, but the output is still 20 mV instead of 0 V. This happens because the two MOSFETs or drain resistors are never perfectly identical. A small correction voltage must be applied at the input to bring the output back to 0 V. That correction voltage is called the MOS input offset voltage.',
    equations: ['VOS = (VOV/2)(ΔRD/RD + Δ(W/L)/(W/L)) + ΔVt'],
  },
  {
    id: 'bjtVos',
    tabLabel: 'BJT Offset Voltage (VOS)',
    explanation:
      'Suppose both base inputs of a BJT differential pair are 0 V, yet a small DC voltage still appears at the output. Slight differences in emitter area or collector resistors make one transistor carry slightly more current than the other. A small voltage applied between the bases brings the output back to 0 V. That correction voltage is called the BJT input offset voltage.',
    equations: ['VOS(BJT) = VT·(ΔRC/RC + ΔIS/IS)'],
  },
  {
    id: 'biasCurr',
    tabLabel: 'Input Bias and Offset Currents (IB and IOS)',
    explanation:
      'Suppose you connect a BJT differential pair to two inputs with zero signal voltage. Even then, a small DC current enters each base to keep the transistors working, and slight differences in `β` make the two currents unequal. The average of these two currents is called the input bias current, and the difference between them is called the input offset current.',
    equations: ['IB = (IB1 + IB2)/2', 'IOS = |IB1 − IB2|'],
  },
  {
    id: 'outputVos',
    tabLabel: 'Output Offset Voltage (VOD)',
    explanation:
      'Suppose both inputs of a differential amplifier are grounded (0 V), yet a voltmeter across the two outputs reads 40 mV instead of 0 V. Slight differences in the load resistors or transistors make one output DC voltage higher than the other. That unwanted DC voltage between the outputs with zero input is called the output offset voltage.',
    equations: ['VOD = Ad·VOS'],
  },
  {
    id: 'outputErr',
    tabLabel: 'Output Error and Rail Clipping',
    explanation:
      'Suppose a differential amplifier has a small 5 mV input offset and a high gain of 1000. The amplifier multiplies that unwanted offset into a 5 V DC shift at the output, leaving little room for the real signal. When the output offset voltage hits the supply-voltage limit, it is called rail clipping.',
    equations: ['VOD = Ad·VOS(total)'],
  },
];

interface DerivStepInfo {
  step: NonidealStep;
  shortTitle: string;
  heading: string;
  bullets: string[];
}

const NONIDEAL_STEPS: DerivStepInfo[] = [
  {
    step: 1,
    shortTitle: '1. Input Offset Voltage',
    heading: 'Output & Input Offset Voltage (VOD and VOS)',
    bullets: [
      '**Output Offset Voltage `VOD`** is the unwanted DC voltage between the outputs (`vC2 − vC1 ≠ 0`) when both inputs are grounded (`v1 = v2 = 0 V`) because no two parts are identical.',
      '**Input Offset Voltage `VOS`** is the small DC voltage that must be applied between the inputs to bring `VOD` back to `0 V`: **`VOS = VOD / Ad`**.',
      'We model this by placing a small DC voltage source `VOS` at the input of an otherwise ideal amplifier.',
    ],
  },
  {
    step: 2,
    shortTitle: '2. BJT vs MOS Offset',
    heading: 'Why Real Parts Differ (BJT vs. MOS Offset)',
    bullets: [
      'For a **BJT pair**, resistor mismatch `ΔRC/RC` and transistor mismatch `ΔIS/IS` multiply by small `VT = 25 mV`: **`VOS(BJT) = VT·(ΔRC/RC) + VT·(ΔIS/IS)`**.',
      'For a **MOS pair**, mismatches multiply by `VOV/2` (often larger than `VT`), and threshold difference `ΔVt` adds directly: **`VOS(MOS) = (VOV/2)(ΔRD/RD + Δ(W/L)/(W/L)) + ΔVt`**.',
      'Because random errors may not all have the same sign, the typical total offset uses the **RMS sum** `√(VOS1² + VOS2² + VOS3²)`, where `VOS1`, `VOS2`, and `VOS3` are the individual mismatch offsets (load resistor, `W/L` or `IS`, and `ΔVt`).',
    ],
  },
  {
    step: 3,
    shortTitle: '3. IB, IOS & Matching RS',
    heading: 'Input Bias Current, Offset Current & Equal Source Resistors',
    bullets: [
      'A **BJT** needs DC base current (`IB`), while a **MOSFET** gate is insulated so its input current is almost zero.',
      'If the two bases have unequal `β`, the difference is the **input offset current**: **`IOS = |IB1 − IB2|`**.',
      'Passing base currents through source resistors creates error **`ΔV(bias) = IB1·RS1 − IB2·RS2`**. Setting **`RS1 = RS2 = RS`** cancels `IB·RS` and leaves only the much smaller **`IOS·RS`**.',
    ],
  },
  {
    step: 4,
    shortTitle: '4. Drift & Error Fixes',
    heading: 'Temperature Effects & Error Reduction Methods',
    bullets: [
      'When **temperature changes**, resistor values and device voltages shift slightly, causing `VOS` to drift (about `2 mV` per `1 °C` difference between `Q1` and `Q2`).',
      'Common fixes are **careful device matching** (placing pair parts close together), **equal source resistances** (`RS1 = RS2`), and **offset adjustment (trimming)** to null `VOS` near zero.',
      'Work through the three step-by-step derivations below. Key formulas are collected in Tab 5 (Important Equations).',
    ],
  },
];

/* ============================================================================
 * STEP 01: NONIDEAL ERROR MODEL SCHEMATIC SVG (100% CONNECTED)
 * ==========================================================================*/
const NonidealModelSchematicSvg: React.FC<{ activeBlock: NonidealBlockId }> = ({
  activeBlock,
}) => {
  const isVos = activeBlock === 'mosVos' || activeBlock === 'bjtVos';
  const isBias = activeBlock === 'biasCurr';
  const isOut = activeBlock === 'outputVos' || activeBlock === 'outputErr';

  return (
    <svg
      viewBox="0 0 820 306"
      className="w-full h-auto block"
      role="img"
      aria-label="Equivalent circuit of a real differential amplifier modeled as an ideal differential amplifier preceded by input offset voltage VOS and input bias current sinks IB1 and IB2 through source resistances RS1 and RS2"
    >
      {/* Interactive Highlight Frames */}
      {isVos && (
        <rect
          x="294"
          y="42"
          width="136"
          height="92"
          rx="12"
          fill="#fffbeb"
          stroke="#d97706"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {isBias && (
        <rect
          x="104"
          y="64"
          width="196"
          height="226"
          rx="12"
          fill="#fef2f2"
          stroke="#e11d48"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}
      {isOut && (
        <rect
          x="604"
          y="88"
          width="198"
          height="130"
          rx="12"
          fill="#ecfdf5"
          stroke="#059669"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
      )}

      {/* Dashed Real Amplifier Package Boundary */}
      <rect
        x="220"
        y="24"
        width="380"
        height="268"
        rx="14"
        fill="#f8fafc"
        stroke="#94a3b8"
        strokeWidth="1.8"
        strokeDasharray="7 5"
      />
      <text x="410" y="42" textAnchor="middle" fill="#475569" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        REAL DIFFERENTIAL AMPLIFIER (EQUIVALENT ERROR MODEL)
      </text>

      {/* ==================== TOP INPUT BRANCH: v1 -> RS1 -> IB1 -> VOS -> (+) ==================== */}
      <circle cx="56" cy="96" r="5" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.4" />
      <text x="44" y="101" textAnchor="end" fill="#4f46e5" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('v1', 13.5)}
      </text>
      <line x1="61" y1="96" x2="116" y2="96" stroke="#4f46e5" strokeWidth="2.4" />
      {/* RS1 */}
      <rect x="116" y="86" width="48" height="20" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
      <text x="140" y="78" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RS1', 12)}
      </text>
      <line x1="164" y1="96" x2="342" y2="96" stroke="#4f46e5" strokeWidth="2.4" />

      {/* IB1 Current Sink to GND at x = 252 */}
      <circle cx="252" cy="96" r="4" fill="#e11d48" />
      <line x1="252" y1="96" x2="252" y2="122" stroke="#e11d48" strokeWidth="2.2" />
      <circle cx="252" cy="138" r="16" fill="#fef2f2" stroke="#e11d48" strokeWidth="2.2" />
      <line x1="252" y1="128" x2="252" y2="145" stroke="#be123c" strokeWidth="2" />
      <polygon points="252,150 247,142 257,142" fill="#be123c" />
      <text x="275" y="143" fill="#be123c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('IB1', 12)}
      </text>
      <line x1="252" y1="154" x2="252" y2="172" stroke="#0f172a" strokeWidth="2" />
      <line x1="240" y1="172" x2="264" y2="172" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="244" y1="177" x2="260" y2="177" stroke="#0f172a" strokeWidth="1.8" />

      {/* Series Input Offset Voltage Source VOS (center 362, 96, r=20) */}
      <circle cx="362" cy="96" r="20" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" />
      <text x="351" y="100" textAnchor="middle" fill="#b45309" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        +
      </text>
      <text x="373" y="100" textAnchor="middle" fill="#b45309" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        −
      </text>
      <text x="362" y="68" textAnchor="middle" fill="#b45309" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('VOS', 13)}
      </text>
      {/* Wire from VOS right edge (382,96) straight into Ideal Amp (+) input at (434, 96) */}
      <line x1="382" y1="96" x2="434" y2="96" stroke="#4f46e5" strokeWidth="2.6" />

      {/* ==================== BOTTOM INPUT BRANCH: v2 -> RS2 -> IB2 -> (-) ==================== */}
      <circle cx="56" cy="204" r="5" fill="#ecfdf5" stroke="#059669" strokeWidth="2.4" />
      <text x="44" y="209" textAnchor="end" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('v2', 13.5)}
      </text>
      <line x1="61" y1="204" x2="116" y2="204" stroke="#059669" strokeWidth="2.4" />
      {/* RS2 */}
      <rect x="116" y="194" width="48" height="20" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
      <text x="140" y="186" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RS2', 12)}
      </text>
      <line x1="164" y1="204" x2="434" y2="204" stroke="#059669" strokeWidth="2.6" />

      {/* IB2 Current Sink to GND at x = 252 */}
      <circle cx="252" cy="204" r="4" fill="#e11d48" />
      <line x1="252" y1="204" x2="252" y2="224" stroke="#e11d48" strokeWidth="2.2" />
      <circle cx="252" cy="240" r="16" fill="#fef2f2" stroke="#e11d48" strokeWidth="2.2" />
      <line x1="252" y1="230" x2="252" y2="247" stroke="#be123c" strokeWidth="2" />
      <polygon points="252,252 247,244 257,244" fill="#be123c" />
      <text x="275" y="245" fill="#be123c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('IB2', 12)}
      </text>
      <line x1="252" y1="256" x2="252" y2="274" stroke="#0f172a" strokeWidth="2" />
      <line x1="240" y1="274" x2="264" y2="274" stroke="#0f172a" strokeWidth="2.2" />
      <line x1="244" y1="279" x2="260" y2="279" stroke="#0f172a" strokeWidth="1.8" />

      {/* ==================== IDEAL DIFFERENTIAL AMPLIFIER TRIANGLE ==================== */}
      <polygon
        points="434,64 434,236 584,150"
        fill="#eef2ff"
        stroke="#4f46e5"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <text x="452" y="102" fill="#4f46e5" fontSize="16" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        +
      </text>
      <text x="452" y="210" fill="#059669" fontSize="16" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        −
      </text>
      <text x="498" y="144" textAnchor="middle" fill="#312e81" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        IDEAL
      </text>
      <text x="498" y="162" textAnchor="middle" fill="#4338ca" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Gain {renderSvgNotation('Ad', 12)}
      </text>
      <text x="498" y="179" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        (Zero Error)
      </text>

      {/* ==================== OUTPUT TERMINAL & ERROR BOX ==================== */}
      <line x1="584" y1="150" x2="646" y2="150" stroke="#059669" strokeWidth="2.8" />
      <circle cx="651" cy="150" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.6" />
      <text x="664" y="138" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vo', 13.5)} <tspan dy="-3.2" fontSize="11.5">(Total)</tspan>
      </text>
      <text x="664" y="158" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        = {renderSvgNotation('Ad·(vid ± VOS)', 11.5)}
      </text>
      <text x="664" y="177" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        − {renderSvgNotation('Ad·(IB1·RS1−IB2·RS2)', 10.5)}
      </text>
      <text x="664" y="196" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        + {renderSvgNotation('Acm·vcm', 11)}
      </text>
    </svg>
  );
};

/* ============================================================================
 * STEP 02: 4-STEP NONIDEAL ANALYSIS VISUAL DIAGRAM (100% CONNECTED)
 * ==========================================================================*/
const NonidealDerivationSvg: React.FC<{ step: NonidealStep }> = ({ step }) => {
  if (step === 1) {
    return (
      <svg
        viewBox="0 0 820 278"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 1: Side-by-side test schematics showing grounded-input real mismatched differential pair producing VOD and ideal pair with input-referred offset source VOS nulling VOD to zero"
      >
        {/* Top Banner */}
        <rect x="18" y="8" width="784" height="24" rx="6" fill="#fffbeb" stroke="#fcd34d" strokeWidth="1.4" />
        <text x="410" y="24" textAnchor="middle" fill="#92400e" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          GROUNDED-INPUT TEST: REAL PAIR VS. EQUIVALENT MODEL
        </text>

        {/* --- LEFT SCHEMATIC: Real Mismatched Pair with Grounded Inputs --- */}
        <rect x="18" y="38" width="380" height="198" rx="10" fill="#fef2f2" stroke="#e11d48" strokeWidth="1.8" />
        <text x="208" y="56" textAnchor="middle" fill="#9f1239" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          1. GROUND INPUTS (REAL PAIR)
        </text>
        {/* +VCC */}
        <line x1="112" y1="68" x2="304" y2="68" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="208" y="65" textAnchor="middle" fill="#991b1b" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+VCC</text>
        <circle cx="148" cy="68" r="3" fill="#b91c1c" />
        <circle cx="268" cy="68" r="3" fill="#b91c1c" />
        {/* RC vs RC + ΔRC */}
        <line x1="148" y1="68" x2="148" y2="76" stroke="#0f172a" strokeWidth="1.8" />
        <rect x="140" y="76" width="16" height="24" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
        <text x="134" y="92" textAnchor="end" fill="#0f172a" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RC', 9.8)}</text>
        <line x1="148" y1="100" x2="148" y2="116" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="268" y1="68" x2="268" y2="76" stroke="#0f172a" strokeWidth="1.8" />
        <rect x="260" y="76" width="16" height="24" rx="2" fill="#fee2e2" stroke="#e11d48" strokeWidth="1.8" />
        <text x="282" y="92" textAnchor="start" fill="#be123c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RC+ΔRC', 9.5)}</text>
        <line x1="268" y1="100" x2="268" y2="116" stroke="#0f172a" strokeWidth="1.8" />
        {/* vC1 / vC2 taps */}
        <circle cx="148" cy="108" r="3" fill="#e11d48" />
        <circle cx="268" cy="108" r="3" fill="#e11d48" />
        <line x1="148" y1="108" x2="108" y2="108" stroke="#e11d48" strokeWidth="1.6" />
        <line x1="268" y1="108" x2="308" y2="108" stroke="#e11d48" strokeWidth="1.6" />
        <text x="103" y="111" textAnchor="end" fill="#be123c" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('vC1', 9.2)}</text>
        <text x="313" y="111" textAnchor="start" fill="#be123c" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('vC2', 9.2)}</text>
        {/* Q1 & Q2 */}
        <circle cx="137" cy="130" r="14" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" />
        <line x1="128" y1="120" x2="128" y2="140" stroke="#1e293b" strokeWidth="2.5" />
        <line x1="128" y1="125" x2="148" y2="116" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="128" y1="135" x2="148" y2="144" stroke="#1e293b" strokeWidth="1.8" />
        <polygon points="145,143 139,145 141,139" fill="#1e293b" />
        {/* Grounded B1 */}
        <line x1="88" y1="130" x2="128" y2="130" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="88" y1="130" x2="88" y2="148" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="78" y1="148" x2="98" y2="148" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="82" y1="152" x2="94" y2="152" stroke="#0f172a" strokeWidth="1.4" />
        <text x="72" y="133" textAnchor="end" fill="#475569" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">0 V</text>

        <circle cx="279" cy="130" r="14" fill="#ffffff" stroke="#e11d48" strokeWidth="1.8" />
        <line x1="288" y1="120" x2="288" y2="140" stroke="#1e293b" strokeWidth="2.5" />
        <line x1="288" y1="125" x2="268" y2="116" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="288" y1="135" x2="268" y2="144" stroke="#1e293b" strokeWidth="1.8" />
        <polygon points="271,143 277,145 275,139" fill="#1e293b" />
        {/* Grounded B2 */}
        <line x1="288" y1="130" x2="328" y2="130" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="328" y1="130" x2="328" y2="148" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="318" y1="148" x2="338" y2="148" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="322" y1="152" x2="334" y2="152" stroke="#0f172a" strokeWidth="1.4" />
        <text x="344" y="133" textAnchor="start" fill="#475569" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">0 V</text>
        {/* Node E + IEE */}
        <line x1="148" y1="144" x2="148" y2="162" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="268" y1="144" x2="268" y2="162" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="148" y1="162" x2="268" y2="162" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="208" cy="162" r="3.4" fill="#d97706" />
        <line x1="208" y1="162" x2="208" y2="169" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="208" cy="179" r="9.5" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
        <line x1="208" y1="174" x2="208" y2="182" stroke="#b45309" strokeWidth="1.5" />
        <polygon points="208,186 204,180 212,180" fill="#b45309" />
        <text x="223" y="183" fill="#92400e" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('IEE', 9.5)}</text>
        {/* Result strip */}
        <rect x="36" y="198" width="344" height="28" rx="6" fill="#ffffff" stroke="#fda4af" strokeWidth="1.4" />
        <text x="208" y="216" textAnchor="middle" fill="#9f1239" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Produces output offset voltage {renderSvgNotation('VOD', 10.2)}
        </text>

        {/* Center Equals / Model Arrow */}
        <line x1="399" y1="132" x2="416" y2="132" stroke="#059669" strokeWidth="2.8" />
        <polygon points="413,126 413,138 422,132" fill="#059669" />

        {/* --- RIGHT SCHEMATIC: Input-Referred VOS Equivalent Model --- */}
        <rect x="422" y="38" width="380" height="198" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
        <text x="612" y="56" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          2. INPUT-REFERRED {renderSvgNotation('VOS', 11)} EQUIVALENT MODEL
        </text>
        {/* Ground -> DC VOS source -> + input of ideal amp */}
        <line x1="458" y1="106" x2="458" y2="124" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="448" y1="124" x2="468" y2="124" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="452" y1="128" x2="464" y2="128" stroke="#0f172a" strokeWidth="1.4" />
        <line x1="458" y1="106" x2="508" y2="106" stroke="#0f172a" strokeWidth="2" />
        {/* DC Battery/Source VOS */}
        <circle cx="524" cy="106" r="16" fill="#fffbeb" stroke="#d97706" strokeWidth="2" />
        <text x="518" y="109" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
        <text x="530" y="109" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
        <text x="524" y="84" textAnchor="middle" fill="#92400e" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('VOS (Null)', 10)}
        </text>
        <line x1="540" y1="106" x2="594" y2="106" stroke="#d97706" strokeWidth="2.2" />
        <text x="567" y="99" textAnchor="middle" fill="#b45309" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vid=−VOS', 9.2)}
        </text>

        {/* Grounded - input */}
        <line x1="458" y1="154" x2="594" y2="154" stroke="#0f172a" strokeWidth="2" />
        <line x1="458" y1="154" x2="458" y2="172" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="448" y1="172" x2="468" y2="172" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="452" y1="176" x2="464" y2="176" stroke="#0f172a" strokeWidth="1.4" />

        {/* Ideal Diff Amp Triangle */}
        <polygon points="594,82 594,178 690,130" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
        <text x="606" y="111" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
        <text x="606" y="160" fill="#475569" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
        <text x="634" y="128" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">IDEAL</text>
        <text x="634" y="142" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Ad</text>

        {/* Output = 0 V */}
        <line x1="690" y1="130" x2="736" y2="130" stroke="#059669" strokeWidth="2.4" />
        <circle cx="740" cy="130" r="4" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
        <text x="748" y="126" textAnchor="start" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('VOD', 10)}</text>
        <text x="748" y="140" textAnchor="start" fill="#047857" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">= 0 V</text>

        {/* Result strip */}
        <rect x="440" y="198" width="344" height="28" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.4" />
        <text x="612" y="216" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Small input source nulls output to 0 V · sign is ±
        </text>

        {/* Bottom Strip */}
        <rect x="18" y="242" width="784" height="28" rx="7" fill="#0f172a" />
        <text x="410" y="260" textAnchor="middle" fill="#f8fafc" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          INTUITION:  With a 1 mV sensor signal and {renderSvgNotation('VOS = 5 mV,', 11.2)} the DC error is 5× larger than the signal
        </text>
      </svg>
    );
  }

  if (step === 2) {
    return (
      <svg
        viewBox="0 0 820 278"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 2: Side-by-side mismatch schematics comparing BJT pair offset sources delta RC and delta IS versus MOS pair offset sources delta RD, delta W over L, and delta Vt"
      >
        {/* Top Banner */}
        <rect x="18" y="8" width="784" height="24" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.4" />
        <text x="410" y="24" textAnchor="middle" fill="#312e81" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          WHY BJT PAIRS HAVE LOWER OFFSET: SMALL {renderSvgNotation('VT', 11.2)} &amp; NO {renderSvgNotation('ΔVt', 11.2)}
        </text>

        {/* --- LEFT SCHEMATIC: BJT Mismatch Pair --- */}
        <rect x="18" y="38" width="384" height="198" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
        <text x="210" y="56" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          BJT MISMATCH PAIR ({renderSvgNotation('VOS ≈ 0.5–3 mV)', 11)}
        </text>
        {/* +VCC */}
        <line x1="114" y1="68" x2="306" y2="68" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="210" y="65" textAnchor="middle" fill="#991b1b" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+VCC</text>
        <circle cx="150" cy="68" r="3" fill="#b91c1c" />
        <circle cx="270" cy="68" r="3" fill="#b91c1c" />
        {/* RC vs RC+ΔRC */}
        <line x1="150" y1="68" x2="150" y2="75" stroke="#0f172a" strokeWidth="1.8" />
        <rect x="142" y="75" width="16" height="24" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
        <text x="136" y="91" textAnchor="end" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RC', 9.5)}</text>
        <line x1="150" y1="99" x2="150" y2="112" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="270" y1="68" x2="270" y2="75" stroke="#0f172a" strokeWidth="1.8" />
        <rect x="262" y="75" width="16" height="24" rx="2" fill="#d1fae5" stroke="#059669" strokeWidth="1.8" />
        <text x="284" y="91" textAnchor="start" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RC+ΔRC', 9.5)}</text>
        <line x1="270" y1="99" x2="270" y2="112" stroke="#0f172a" strokeWidth="1.8" />
        {/* Q1 (IS) */}
        <circle cx="139" cy="126" r="14" fill="#ffffff" stroke="#059669" strokeWidth="1.8" />
        <line x1="130" y1="116" x2="130" y2="136" stroke="#1e293b" strokeWidth="2.5" />
        <line x1="130" y1="121" x2="150" y2="112" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="130" y1="131" x2="150" y2="140" stroke="#1e293b" strokeWidth="1.8" />
        <polygon points="147,139 141,141 143,135" fill="#1e293b" />
        <text x="160" y="129" fill="#065f46" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('IS', 9.2)}</text>
        {/* VOS source at B1 */}
        <line x1="100" y1="126" x2="130" y2="126" stroke="#d97706" strokeWidth="1.8" />
        <circle cx="88" cy="126" r="11" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
        <text x="88" y="129" textAnchor="middle" fill="#b45309" fontSize="7.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('VOS', 7.8)}</text>
        <line x1="56" y1="126" x2="77" y2="126" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="56" y1="126" x2="56" y2="142" stroke="#0f172a" strokeWidth="1.6" />
        <line x1="48" y1="142" x2="64" y2="142" stroke="#0f172a" strokeWidth="1.6" />
        {/* Q2 (IS + ΔIS) */}
        <circle cx="281" cy="126" r="14" fill="#d1fae5" stroke="#059669" strokeWidth="1.8" />
        <line x1="290" y1="116" x2="290" y2="136" stroke="#1e293b" strokeWidth="2.5" />
        <line x1="290" y1="121" x2="270" y2="112" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="290" y1="131" x2="270" y2="140" stroke="#1e293b" strokeWidth="1.8" />
        <polygon points="273,139 279,141 277,135" fill="#1e293b" />
        <text x="260" y="129" textAnchor="end" fill="#065f46" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('IS+ΔIS', 9.2)}</text>
        <line x1="290" y1="126" x2="346" y2="126" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="346" y1="126" x2="346" y2="142" stroke="#0f172a" strokeWidth="1.6" />
        <line x1="338" y1="142" x2="354" y2="142" stroke="#0f172a" strokeWidth="1.6" />
        {/* Node E + IEE */}
        <line x1="150" y1="140" x2="150" y2="158" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="270" y1="140" x2="270" y2="158" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="150" y1="158" x2="270" y2="158" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="210" cy="158" r="3.4" fill="#d97706" />
        <line x1="210" y1="158" x2="210" y2="164" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="210" cy="173" r="8.5" fill="#fffbeb" stroke="#d97706" strokeWidth="1.6" />
        <text x="223" y="176" fill="#92400e" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('IEE', 9)}</text>
        {/* Formula Strip */}
        <rect x="30" y="190" width="360" height="38" rx="6" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.4" />
        <text x="210" y="206" textAnchor="middle" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Scaled by small thermal voltage {renderSvgNotation('VT', 9.8)}
        </text>
        <text x="210" y="221" textAnchor="middle" fill="#065f46" fontSize="9.1" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          1% mismatch adds only 0.25 mV
        </text>

        {/* --- RIGHT SCHEMATIC: MOS Mismatch Pair --- */}
        <rect x="418" y="38" width="384" height="198" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
        <text x="610" y="56" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          MOS MISMATCH PAIR ({renderSvgNotation('VOS ≈ 2–15 mV)', 11)}
        </text>
        {/* +VDD */}
        <line x1="514" y1="68" x2="706" y2="68" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="610" y="65" textAnchor="middle" fill="#991b1b" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+VDD</text>
        <circle cx="550" cy="68" r="3" fill="#b91c1c" />
        <circle cx="670" cy="68" r="3" fill="#b91c1c" />
        {/* RD vs RD+ΔRD */}
        <line x1="550" y1="68" x2="550" y2="75" stroke="#0f172a" strokeWidth="1.8" />
        <rect x="542" y="75" width="16" height="24" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
        <text x="536" y="91" textAnchor="end" fill="#0f172a" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RD', 9.5)}</text>
        <line x1="550" y1="99" x2="550" y2="112" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="670" y1="68" x2="670" y2="75" stroke="#0f172a" strokeWidth="1.8" />
        <rect x="662" y="75" width="16" height="24" rx="2" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="1.8" />
        <text x="684" y="91" textAnchor="start" fill="#312e81" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RD+ΔRD', 9.5)}</text>
        <line x1="670" y1="99" x2="670" y2="112" stroke="#0f172a" strokeWidth="1.8" />
        {/* M1 NMOS */}
        <line x1="528" y1="112" x2="528" y2="140" stroke="#4f46e5" strokeWidth="2.4" />
        <line x1="533" y1="110" x2="533" y2="142" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="533" y1="112" x2="550" y2="112" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="533" y1="140" x2="550" y2="140" stroke="#1e293b" strokeWidth="1.8" />
        <polygon points="548,140 541,136 541,144" fill="#1e293b" />
        <text x="556" y="129" fill="#312e81" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">W/L</text>
        {/* ΔVt series source at G1 */}
        <line x1="500" y1="126" x2="528" y2="126" stroke="#d97706" strokeWidth="1.8" />
        <circle cx="488" cy="126" r="11" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
        <text x="488" y="129" textAnchor="middle" fill="#b45309" fontSize="7.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('ΔVt', 7.8)}</text>
        <line x1="456" y1="126" x2="477" y2="126" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="456" y1="126" x2="456" y2="142" stroke="#0f172a" strokeWidth="1.6" />
        <line x1="448" y1="142" x2="464" y2="142" stroke="#0f172a" strokeWidth="1.6" />
        {/* M2 NMOS mirrored (W/L + Δ) */}
        <line x1="692" y1="112" x2="692" y2="140" stroke="#4f46e5" strokeWidth="2.4" />
        <line x1="687" y1="110" x2="687" y2="142" stroke="#1e293b" strokeWidth="2.2" />
        <line x1="687" y1="112" x2="670" y2="112" stroke="#1e293b" strokeWidth="1.8" />
        <line x1="687" y1="140" x2="670" y2="140" stroke="#1e293b" strokeWidth="1.8" />
        <polygon points="672,140 679,136 679,144" fill="#1e293b" />
        <text x="664" y="129" textAnchor="end" fill="#4338ca" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">W/L+Δ</text>
        <line x1="692" y1="126" x2="746" y2="126" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="746" y1="126" x2="746" y2="142" stroke="#0f172a" strokeWidth="1.6" />
        <line x1="738" y1="142" x2="754" y2="142" stroke="#0f172a" strokeWidth="1.6" />
        {/* Node S + ISS */}
        <line x1="550" y1="140" x2="550" y2="158" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="670" y1="140" x2="670" y2="158" stroke="#0f172a" strokeWidth="1.8" />
        <line x1="550" y1="158" x2="670" y2="158" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="610" cy="158" r="3.4" fill="#d97706" />
        <line x1="610" y1="158" x2="610" y2="164" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="610" cy="173" r="8.5" fill="#fffbeb" stroke="#d97706" strokeWidth="1.6" />
        <text x="623" y="176" fill="#92400e" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('ISS', 9)}</text>
        {/* Formula Strip */}
        <rect x="430" y="190" width="360" height="38" rx="6" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.4" />
        <text x="610" y="206" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Scaled by larger {renderSvgNotation('VOV/2', 9.5)} plus direct {renderSvgNotation('ΔVt', 9.5)}
        </text>
        <text x="610" y="221" textAnchor="middle" fill="#312e81" fontSize="9.1" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Use large W·L &amp; small {renderSvgNotation('VOV', 9.1)}<tspan dy="-2.2"> to lower offset</tspan>
        </text>

        {/* Bottom Strip */}
        <rect x="18" y="242" width="784" height="28" rx="7" fill="#0f172a" />
        <text x="410" y="260" textAnchor="middle" fill="#f8fafc" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          STATISTICAL RULE:  Independent mismatches rarely add in the same direction (use RMS sum)
        </text>
      </svg>
    );
  }

  if (step === 3) {
    return (
      <svg
        viewBox="0 0 820 256"
        className="w-full h-auto block"
        role="img"
        aria-label="Step 3: Comparing unmatched versus matched BJT base resistances showing how setting RS1 equals RS2 cancels IB times RS and leaves only IOS times RS"
      >
        {/* Left Zone: Unmatched RS1 vs Grounded Base 2 */}
        <rect x="18" y="14" width="376" height="228" rx="12" fill="#fef2f2" stroke="#e11d48" strokeWidth="2.2" />
        <text x="206" y="36" textAnchor="middle" fill="#9f1239" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          UNMATCHED BASES ({renderSvgNotation('RS1 = RS, RS2 = 0', 12)})
        </text>

        {/* Grounded input -> RS1 -> + input */}
        <line x1="60" y1="88" x2="96" y2="88" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="60" y1="88" x2="60" y2="112" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="48" y1="112" x2="72" y2="112" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="96" y="78" width="52" height="20" rx="3" fill="#ffffff" stroke="#e11d48" strokeWidth="2" />
        <text x="122" y="70" textAnchor="middle" fill="#be123c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RS', 11.5)}
        </text>
        <line x1="148" y1="88" x2="232" y2="88" stroke="#e11d48" strokeWidth="2.4" />
        <text x="190" y="79" textAnchor="middle" fill="#be123c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IB1 →', 11)}
        </text>

        {/* Direct ground to - input */}
        <line x1="60" y1="142" x2="232" y2="142" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="60" y1="142" x2="60" y2="164" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="48" y1="164" x2="72" y2="164" stroke="#0f172a" strokeWidth="2.2" />
        <text x="122" y="134" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          0 Ω (Short)
        </text>

        {/* Mini Amp Triangle */}
        <polygon points="232,64 232,166 322,115" fill="#ffffff" stroke="#e11d48" strokeWidth="2.2" />
        <text x="244" y="94" fill="#be123c" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
        <text x="244" y="148" fill="#475569" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
        <line x1="322" y1="115" x2="364" y2="115" stroke="#e11d48" strokeWidth="2.4" />
        <circle cx="368" cy="115" r="4" fill="#ffffff" stroke="#e11d48" strokeWidth="2.2" />

        {/* Result Box Left */}
        <rect x="38" y="182" width="336" height="44" rx="8" fill="#ffffff" stroke="#fda4af" strokeWidth="1.6" />
        <text x="206" y="201" textAnchor="middle" fill="#9f1239" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          UNBALANCED DC BIAS DROP
        </text>
        <text x="206" y="218" textAnchor="middle" fill="#be123c" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Large bias error (5–10× higher)
        </text>

        {/* Right Zone: Matched RS1 = RS2 = RS */}
        <rect x="426" y="14" width="376" height="228" rx="12" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
        <text x="614" y="36" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          MATCHED BASES ({renderSvgNotation('RS1 = RS2 = RS)', 12)}
        </text>

        {/* Top RS */}
        <line x1="468" y1="88" x2="504" y2="88" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="468" y1="88" x2="468" y2="112" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="456" y1="112" x2="480" y2="112" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="504" y="78" width="52" height="20" rx="3" fill="#ffffff" stroke="#059669" strokeWidth="2" />
        <text x="530" y="70" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RS', 11.5)}
        </text>
        <line x1="556" y1="88" x2="640" y2="88" stroke="#059669" strokeWidth="2.4" />
        <text x="598" y="79" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IB1 →', 11)}
        </text>

        {/* Bottom Matching RS */}
        <line x1="468" y1="142" x2="504" y2="142" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="468" y1="142" x2="468" y2="164" stroke="#0f172a" strokeWidth="2.2" />
        <line x1="456" y1="164" x2="480" y2="164" stroke="#0f172a" strokeWidth="2.2" />
        <rect x="504" y="132" width="52" height="20" rx="3" fill="#ffffff" stroke="#059669" strokeWidth="2" />
        <text x="530" y="124" textAnchor="middle" fill="#047857" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RS', 11.5)}
        </text>
        <line x1="556" y1="142" x2="640" y2="142" stroke="#059669" strokeWidth="2.4" />
        <text x="598" y="133" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IB2 →', 11)}
        </text>

        {/* Mini Amp Triangle Right */}
        <polygon points="640,64 640,166 730,115" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
        <text x="652" y="94" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+</text>
        <text x="652" y="148" fill="#047857" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">−</text>
        <line x1="730" y1="115" x2="772" y2="115" stroke="#059669" strokeWidth="2.4" />
        <circle cx="776" cy="115" r="4" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />

        {/* Result Box Right */}
        <rect x="446" y="182" width="336" height="44" rx="8" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.6" />
        <text x="614" y="201" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          COMMON BIAS DROP CANCELS
        </text>
        <text x="614" y="218" textAnchor="middle" fill="#047857" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Only small offset current remains (5–10× lower)
        </text>
      </svg>
    );
  }

  // Step 4: Precision IC Mitigation Mini-Schematics
  return (
    <svg
      viewBox="0 0 820 278"
      className="w-full h-auto block"
      role="img"
      aria-label="Step 4: Three mini-schematics showing common-centroid ABBA quad layout, matched-source resistor compensation with high-RSS tail, and offset-null potentiometer trim circuit"
    >
      {/* Top Banner */}
      <rect x="18" y="8" width="784" height="24" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.4" />
      <text x="410" y="24" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        HOW PRECISION ANALOG ICS FIGHT OFFSET, BIAS CURRENT &amp; THERMAL DRIFT
      </text>

      {/* --- SCHEMATIC 1: Common-Centroid ABBA Quad Layout --- */}
      <rect x="18" y="38" width="250" height="198" rx="10" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
      <text x="143" y="56" textAnchor="middle" fill="#312e81" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        1. COMMON-CENTROID QUAD
      </text>
      {/* Diagonal cross-coupled wiring */}
      <line x1="94" y1="98" x2="192" y2="150" stroke="#4f46e5" strokeWidth="2.2" />
      <line x1="192" y1="98" x2="94" y2="150" stroke="#059669" strokeWidth="2.2" />
      {/* Center centroid dot */}
      <circle cx="143" cy="124" r="3.6" fill="#d97706" />
      {/* Top-Left: A1 */}
      <rect x="66" y="76" width="56" height="40" rx="5" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="2" />
      <text x="94" y="99" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Q1a</text>
      <circle cx="94" cy="116" r="2.8" fill="#4f46e5" />
      {/* Top-Right: B1 */}
      <rect x="164" y="76" width="56" height="40" rx="5" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
      <text x="192" y="99" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Q2a</text>
      <circle cx="192" cy="116" r="2.8" fill="#059669" />
      {/* Bottom-Left: B2 */}
      <rect x="66" y="132" width="56" height="40" rx="5" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
      <text x="94" y="155" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Q2b</text>
      <circle cx="94" cy="132" r="2.8" fill="#059669" />
      {/* Bottom-Right: A2 */}
      <rect x="164" y="132" width="56" height="40" rx="5" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="2" />
      <text x="192" y="155" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Q1b</text>
      <circle cx="192" cy="132" r="2.8" fill="#4f46e5" />
      {/* Parallel labels */}
      <text x="143" y="189" textAnchor="middle" fill="#312e81" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Matched diagonal pairs
      </text>
      <rect x="30" y="198" width="226" height="28" rx="5" fill="#ffffff" stroke="#a5b4fc" strokeWidth="1.2" />
      <text x="143" y="216" textAnchor="middle" fill="#4338ca" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Cancels wafer &amp; thermal gradients
      </text>

      {/* --- SCHEMATIC 2: Matched-Source & High-RSS Compensation --- */}
      <rect x="285" y="38" width="250" height="198" rx="10" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
      <text x="410" y="56" textAnchor="middle" fill="#92400e" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        2. MATCH {renderSvgNotation('RS1=RS2', 10.5)} &amp; {renderSvgNotation('RSS', 10.5)}
      </text>
      {/* Left RS1 */}
      <line x1="306" y1="100" x2="318" y2="100" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="306" y1="100" x2="306" y2="114" stroke="#0f172a" strokeWidth="1.6" />
      <line x1="298" y1="114" x2="314" y2="114" stroke="#0f172a" strokeWidth="1.6" />
      <rect x="318" y="92" width="32" height="16" rx="2" fill="#ffffff" stroke="#d97706" strokeWidth="1.8" />
      <text x="334" y="88" textAnchor="middle" fill="#92400e" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RS', 9)}</text>
      <line x1="350" y1="100" x2="378" y2="100" stroke="#d97706" strokeWidth="1.8" />
      {/* Right RS2 */}
      <line x1="470" y1="100" x2="502" y2="100" stroke="#d97706" strokeWidth="1.8" />
      <rect x="470" y="92" width="32" height="16" rx="2" fill="#ffffff" stroke="#d97706" strokeWidth="1.8" />
      <text x="486" y="88" textAnchor="middle" fill="#92400e" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RS', 9)}</text>
      <line x1="502" y1="100" x2="514" y2="100" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="514" y1="100" x2="514" y2="114" stroke="#0f172a" strokeWidth="1.6" />
      <line x1="506" y1="114" x2="522" y2="114" stroke="#0f172a" strokeWidth="1.6" />
      {/* Mini Q1 / Q2 differential pair */}
      <circle cx="386" cy="100" r="10" fill="#ffffff" stroke="#d97706" strokeWidth="1.8" />
      <text x="386" y="103" textAnchor="middle" fill="#92400e" fontSize="7.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Q1</text>
      <circle cx="434" cy="100" r="10" fill="#ffffff" stroke="#d97706" strokeWidth="1.8" />
      <text x="434" y="103" textAnchor="middle" fill="#92400e" fontSize="7.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Q2</text>
      {/* Common Node E */}
      <line x1="386" y1="110" x2="386" y2="128" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="434" y1="110" x2="434" y2="128" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="386" y1="128" x2="434" y2="128" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="410" cy="128" r="3.4" fill="#d97706" />
      {/* High-RSS tail source */}
      <line x1="410" y1="128" x2="410" y2="138" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="410" cy="150" r="12" fill="#ffffff" stroke="#d97706" strokeWidth="2" />
      <line x1="410" y1="143" x2="410" y2="154" stroke="#b45309" strokeWidth="1.6" />
      <polygon points="410,158 406,151 414,151" fill="#b45309" />
      <text x="427" y="153" fill="#92400e" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">High {renderSvgNotation('RSS', 8.8)}</text>
      <line x1="410" y1="162" x2="410" y2="178" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="398" y1="178" x2="422" y2="178" stroke="#0f172a" strokeWidth="1.8" />
      <text x="410" y="191" textAnchor="middle" fill="#92400e" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Equal input paths match voltage drop
      </text>
      <rect x="297" y="198" width="226" height="28" rx="5" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.2" />
      <text x="410" y="216" textAnchor="middle" fill="#b45309" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Cancels bias drop &amp; boosts CMRR
      </text>

      {/* --- SCHEMATIC 3: Offset-Null Potentiometer Trim --- */}
      <rect x="552" y="38" width="250" height="198" rx="10" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
      <text x="677" y="56" textAnchor="middle" fill="#065f46" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        3. OFFSET-NULL TRIM POT
      </text>
      {/* +VCC to pot wiper */}
      <line x1="652" y1="70" x2="702" y2="70" stroke="#b91c1c" strokeWidth="2.2" />
      <text x="677" y="67" textAnchor="middle" fill="#991b1b" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">+VCC</text>
      <line x1="677" y1="70" x2="677" y2="86" stroke="#b91c1c" strokeWidth="1.8" />
      <polygon points="677,92 672,84 682,84" fill="#b91c1c" />
      {/* Trim Potentiometer across RC1 & RC2 */}
      <rect x="633" y="92" width="88" height="16" rx="2" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
      <text x="677" y="103" textAnchor="middle" fill="#065f46" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Rnull</text>
      <line x1="633" y1="100" x2="622" y2="100" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="721" y1="100" x2="732" y2="100" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="622" cy="100" r="3" fill="#059669" />
      <circle cx="732" cy="100" r="3" fill="#059669" />
      {/* RC1 & RC2 down to Q1 & Q2 */}
      <line x1="622" y1="100" x2="622" y2="112" stroke="#0f172a" strokeWidth="1.8" />
      <rect x="614" y="112" width="16" height="24" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
      <text x="608" y="128" textAnchor="end" fill="#0f172a" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RC1', 8.8)}</text>
      <line x1="622" y1="136" x2="622" y2="152" stroke="#0f172a" strokeWidth="1.8" />

      <line x1="732" y1="100" x2="732" y2="112" stroke="#0f172a" strokeWidth="1.8" />
      <rect x="724" y="112" width="16" height="24" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
      <text x="746" y="128" textAnchor="start" fill="#0f172a" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{renderSvgNotation('RC2', 8.8)}</text>
      <line x1="732" y1="136" x2="732" y2="152" stroke="#0f172a" strokeWidth="1.8" />
      {/* Q1 / Q2 nodes */}
      <circle cx="622" cy="162" r="10" fill="#ffffff" stroke="#059669" strokeWidth="1.8" />
      <text x="622" y="165" textAnchor="middle" fill="#065f46" fontSize="7.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Q1</text>
      <circle cx="732" cy="162" r="10" fill="#ffffff" stroke="#059669" strokeWidth="1.8" />
      <text x="732" y="165" textAnchor="middle" fill="#065f46" fontSize="7.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Q2</text>
      <line x1="622" y1="172" x2="622" y2="180" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="732" y1="172" x2="732" y2="180" stroke="#0f172a" strokeWidth="1.8" />
      <line x1="622" y1="180" x2="732" y2="180" stroke="#0f172a" strokeWidth="1.8" />
      <circle cx="677" cy="180" r="3.4" fill="#d97706" />
      <text x="677" y="192" textAnchor="middle" fill="#065f46" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Balances both collector loads
      </text>
      <rect x="564" y="198" width="226" height="28" rx="5" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.2" />
      <text x="677" y="216" textAnchor="middle" fill="#047857" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Trims {renderSvgNotation('VOS', 9.2)}<tspan dy="-2.2"> to µV (chopper reduces drift)</tspan>
      </text>

      {/* Bottom Takeaway Strip */}
      <rect x="18" y="242" width="784" height="28" rx="7" fill="#0f172a" />
      <text x="410" y="260" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        THERMAL DRIFT:  Heating shifts resistor and transistor values  |  1 °C diff across {renderSvgNotation('Q1, Q2', 11)}<tspan dy="-2.6"> adds ~2 mV</tspan>
      </text>
    </svg>
  );
};

/* ============================================================================
 * MAIN TOPIC 1.12 COMPONENT: OTHER NONIDEAL CHARACTERISTICS OF DIFF AMP
 * ==========================================================================*/
export const Topic12DiffNonideal: React.FC<Topic12DiffNonidealProps> = ({
  onAskTutor,
}) => {
  const [activeBlock, setActiveBlock] = useState<NonidealBlockId>('mosVos');
  const [derivStep, setDerivStep] = useState<NonidealStep | 'eq' | 'lab'>(1);

  // Interactive Offset & Error Budget Workbench State
  const [family, setFamily] = useState<DeviceFamily>('bjt');
  const [loadMismatchPct, setLoadMismatchPct] = useState<number>(2.0); // ΔR/R (%)
  const [devMismatchPct, setDevMismatchPct] = useState<number>(2.0); // ΔIS/IS or Δ(W/L)/(W/L) (%)
  const [thirdParam, setThirdParam] = useState<number>(10); // BJT: |RS1-RS2| in kΩ (0..50); MOS: ΔVt in mV (0..10)
  const [adGain, setAdGain] = useState<number>(200); // V/V (10..1000)

  const selectedBlockSpec =
    NONIDEAL_BLOCKS.find((b) => b.id === activeBlock) ?? NONIDEAL_BLOCKS[0];

  const lab = useMemo(() => {
    const railV = 5.0; // ±5 V supply rails
    const vtMv = 25; // BJT thermal voltage
    const vovMv = 250; // Typical MOS overdrive VOV = 0.25 V

    let term1Mv = 0; // Load resistor mismatch contribution
    let term2Mv = 0; // Device mismatch (ΔIS/IS or Δ(W/L)) contribution
    let term3Mv = 0; // BJT: Bias-current drop; MOS: ΔVt threshold mismatch
    let term1Label = '';
    let term2Label = '';
    let term3Label = '';

    // BJT bias current metrics (IEE = 1 mA, β = 100 -> IB = 5 µA, IOS = 0.5 µA)
    const ibUa = 5.0;
    const iosUa = 0.5;
    const baseRsMatchKohm = 10; // Nominal matched RS = 10 kΩ

    if (family === 'bjt') {
      term1Mv = vtMv * (loadMismatchPct / 100);
      term2Mv = vtMv * (devMismatchPct / 100);
      // Matched part gives IOS * 10kΩ = 0.005 mV, plus unmatched |RS1-RS2| gives IB * ΔRS
      term3Mv = (iosUa * baseRsMatchKohm + ibUa * thirdParam) / 1000; // µA * kΩ = mV
      term1Label = 'ΔRC / RC';
      term2Label = 'ΔIS / IS';
      term3Label = 'IB·ΔRS + IOS·RS';
    } else {
      term1Mv = (vovMv / 2) * (loadMismatchPct / 100);
      term2Mv = (vovMv / 2) * (devMismatchPct / 100);
      term3Mv = thirdParam; // ΔVt in mV (0..10 mV)
      term1Label = 'ΔRD / RD';
      term2Label = 'Δ(W/L)';
      term3Label = 'ΔVt';
    }

    const vosWorstMv = term1Mv + term2Mv + term3Mv;
    const vosRmsMv = Math.sqrt(
      term1Mv * term1Mv + term2Mv * term2Mv + term3Mv * term3Mv
    );

    const vodIdealV = (vosWorstMv / 1000) * adGain;
    const isClipped = vodIdealV >= railV;
    const vodActualV = Math.min(railV, vodIdealV);
    const headroomPct = Math.min(100, (vodActualV / railV) * 100);

    // Thermal drift estimate
    const driftUvPerC =
      family === 'bjt'
        ? (vosRmsMv * 1000) / 300 // VOS / T at 300 K
        : (vosRmsMv * 1000) / 500; // Rough MOS thermal sensitivity

    // Bar heights for Left SVG Breakdown (scale dynamically up to max of 15 mV or vosWorstMv)
    const maxBarMv = Math.max(8, vosWorstMv * 1.15);
    const barPct = (mv: number) => Math.min(100, Math.max(2, (mv / maxBarMv) * 100));

    let statusLabel = 'Plenty of Output Swing Left';
    let statusTone: 'good' | 'warn' | 'bad' = 'good';
    let observeNote = '';

    if (isClipped) {
      statusLabel = 'Output Hit +5 V Limit';
      statusTone = 'bad';
      observeNote = `Worst-case VOS = ${vosWorstMv.toFixed(2)} mV times Ad = ${adGain} V/V tries to push the DC output to ${vodIdealV.toFixed(2)} V, hitting the +5.0 V limit. Lower Ad, match components better, or ${family === 'bjt' ? 'set ΔRS → 0 kΩ' : 'reduce ΔVt'} to bring it back inside the supply range.`;
    } else if (vodActualV > 2.0) {
      statusLabel = 'Large DC Output Shift (>40% of +5 V)';
      statusTone = 'warn';
      observeNote = `At Ad = ${adGain} V/V, the ${vosWorstMv.toFixed(2)} mV offset uses ${vodActualV.toFixed(2)} V (${headroomPct.toFixed(0)}%) of the 5.0 V swing before any AC signal arrives. ${family === 'bjt' && thirdParam > 5 ? 'The IB·ΔRS term causes most of this shift; setting ΔRS to 0 kΩ shows why equal source resistors help.' : 'Compare the worst-case sum with the smaller RMS (typical) offset.'}`;
    } else {
      statusLabel = 'Good Output Swing Margin';
      statusTone = 'good';
      observeNote = `Worst-case VOS = ${vosWorstMv.toFixed(2)} mV (RMS ${vosRmsMv.toFixed(2)} mV) shifts the DC output by ${vodActualV.toFixed(2)} V (${headroomPct.toFixed(0)}% of +5 V). ${family === 'bjt' ? 'Small VT = 25 mV keeps BJT mismatch error low compared to a MOS pair.' : 'Switch to the BJT pair at the same mismatch to see its smaller offset voltage.'}`;
    }

    return {
      railV,
      term1Mv,
      term2Mv,
      term3Mv,
      term1Label,
      term2Label,
      term3Label,
      vosWorstMv,
      vosRmsMv,
      vodIdealV,
      vodActualV,
      isClipped,
      headroomPct,
      driftUvPerC,
      maxBarMv,
      bar1Pct: barPct(term1Mv),
      bar2Pct: barPct(term2Mv),
      bar3Pct: barPct(term3Mv),
      barTotPct: barPct(vosWorstMv),
      statusLabel,
      statusTone,
      observeNote,
    };
  }, [family, loadMismatchPct, devMismatchPct, thirdParam, adGain]);

  const applyPreset = (
    preset: 'precisionBjt' | 'typicalMos' | 'unmatchedBjt' | 'railClip'
  ) => {
    if (preset === 'precisionBjt') {
      setFamily('bjt');
      setLoadMismatchPct(1.0);
      setDevMismatchPct(1.5);
      setThirdParam(0); // Matched RS1 = RS2
      setAdGain(200);
    } else if (preset === 'typicalMos') {
      setFamily('mos');
      setLoadMismatchPct(2.0);
      setDevMismatchPct(2.0);
      setThirdParam(4.0); // ΔVt = 4 mV
      setAdGain(150);
    } else if (preset === 'unmatchedBjt') {
      setFamily('bjt');
      setLoadMismatchPct(1.0);
      setDevMismatchPct(1.0);
      setThirdParam(40); // Huge 40 kΩ unmatched base resistor
      setAdGain(500);
    } else {
      setFamily('mos');
      setLoadMismatchPct(3.0);
      setDevMismatchPct(3.0);
      setThirdParam(6.0);
      setAdGain(600);
    }
  };

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102a4c] tracking-tight">
            1.12 Other Nonideal Characteristics of the Differential Amplifier
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl leading-relaxed">
            In practice, two transistors or load resistors are never exact copies. Because of these tiny mismatches and small base currents, a real differential amplifier can produce a nonzero DC output even when both inputs are equal (or grounded). This topic explains <strong className="text-slate-900">input and output offset voltage</strong> (<MathFormula formula="VOS, VOD" />), <strong className="text-slate-900">bias and offset currents</strong> (<MathFormula formula="IB, IOS" />), temperature drift, and simple ways to reduce them.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Explain why MOS differential pairs typically have higher input offset voltage VOS than BJT pairs, and how matching source resistances RS1 = RS2 reduces BJT input bias current error.'
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#102a4c] bg-[#eef3f9] border border-[#c5d4e8] hover:bg-[#e1ebf7] rounded transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
        >
          ECA Help
        </button>
      </div>

      {/* ==================== OVERVIEW ==================== */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            Overview: DC Precision Parameters
          </h3>
        </div>

        <div className="p-5 sm:p-6">
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="px-4 py-2.5">Parameter</th>
                  <th className="px-4 py-2.5 text-indigo-800">BJT Diff Pair</th>
                  <th className="px-4 py-2.5 text-emerald-800">MOS Diff Pair</th>
                  <th className="px-4 py-2.5 text-slate-700">Primary Fix</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">
                    Input Offset Voltage (<MathFormula formula="VOS" />)
                  </td>
                  <td className="px-4 py-2.5">Low (0.5–3 mV) — scales with <MathFormula formula="VT = 25 mV" /></td>
                  <td className="px-4 py-2.5">Higher (2–15 mV) — <MathFormula formula="VOV/2" /> + <MathFormula formula="ΔVt" /></td>
                  <td className="px-4 py-2.5">Matched parts, large <MathFormula formula="W·L" />, offset adjustment</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">
                    Output Offset Voltage (<MathFormula formula="VOD" />)
                  </td>
                  <td className="px-4 py-2.5">Smaller at same gain (<MathFormula formula="Ad·VOS(total)" />)</td>
                  <td className="px-4 py-2.5">Larger — can reach supply rail at high <MathFormula formula="Ad" /></td>
                  <td className="px-4 py-2.5">Lower <MathFormula formula="VOS" />, limit DC gain, or trim output</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">
                    Input Bias Current (<MathFormula formula="IB" />)
                  </td>
                  <td className="px-4 py-2.5">Present (nA–µA): base draws <MathFormula formula="IC / β" /></td>
                  <td className="px-4 py-2.5">Almost zero (insulated gate)</td>
                  <td className="px-4 py-2.5">Equal source resistors <MathFormula formula="RS1 = RS2" /></td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">
                    Input Offset Current (<MathFormula formula="IOS" />)
                  </td>
                  <td className="px-4 py-2.5"><MathFormula formula="|IB1 − IB2| ≈ IB·(Δβ/β)" /></td>
                  <td className="px-4 py-2.5">Almost zero</td>
                  <td className="px-4 py-2.5">Matched high-<MathFormula formula="β" /> BJTs and smaller <MathFormula formula="RS" /></td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">
                    Temperature Drift (<MathFormula formula="dVOS/dT" />)
                  </td>
                  <td className="px-4 py-2.5"><MathFormula formula="≈ VOS / T" /> (~3.3 µV/°C per mV)</td>
                  <td className="px-4 py-2.5">Changes with <MathFormula formula="ΔVt" /> and temperature</td>
                  <td className="px-4 py-2.5">Keep both transistors at same temperature</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 01: NONIDEAL ERROR MODEL SCHEMATIC & BLOCK INSPECTOR
       * ==================================================================*/}
      <section
        id="t112-step1"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            1. Circuit Diagram: Equivalent Nonideal Error Model
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Click an error source below the diagram to see where it appears and how to reduce it.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Full-Width Projector-Clear Equivalent Schematic */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
            <div className="max-w-5xl mx-auto">
              <NonidealModelSchematicSvg activeBlock={activeBlock} />
            </div>
          </div>

          {/* Unified Block Inspector & Key Laws */}
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div
              className="flex flex-wrap border-b border-slate-200 bg-slate-50/70 px-2"
              role="tablist"
              aria-label="Inspect Nonideal Differential Amplifier errors"
            >
              {NONIDEAL_BLOCKS.map((block) => {
                const active = activeBlock === block.id;
                return (
                  <button
                    key={block.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveBlock(block.id)}
                    className={`px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#1e3a5f] text-[#102a4c] font-semibold'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    {formatProseNotation(block.tabLabel, `t112-tab-${block.id}`)}
                  </button>
                );
              })}
            </div>

            <div className="p-4 sm:p-5 space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p>
                <RichMathText text={selectedBlockSpec.explanation} inline />
              </p>

              {selectedBlockSpec.equations.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                  {selectedBlockSpec.equations.map((eq) => (
                    <MathFormula
                      key={eq}
                      formula={eq}
                      className="text-xs sm:text-sm font-semibold text-[#102a4c]"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: 4-STEP NONIDEAL DERIVATION & SYMBOLIC EQUATIONS
       * ==================================================================*/}
      <section
        id="t112-step2"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20"
      >
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg sm:text-xl font-bold text-[#102a4c]">
            2. Derivations: Offset Voltage and Input Bias Current Errors
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Follow each step to understand offset voltage, bias current error, and temperature drift, or open the{' '}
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
                    LABORATORY EXERCISE · OFFSET VOLTAGE &amp; DC ERROR BUDGET
                  </>
                ) : derivStep === 'eq' ? (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP 5 OF 5 · 5. IMPORTANT EQUATIONS
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4 text-indigo-600" />
                    STEP {derivStep} OF 5 · {NONIDEAL_STEPS[derivStep - 1].shortTitle.toUpperCase()}
                  </>
                )}
              </div>
              {derivStep !== 'lab' && (
                <button
                  type="button"
                  onClick={() =>
                    setDerivStep((prev) => {
                      if (prev === 'lab' || prev === 'eq') return 1;
                      if (prev === 4) return 'eq';
                      return (prev + 1) as NonidealStep;
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1e3a5f] text-white hover:bg-[#142944] transition-colors whitespace-nowrap"
                >
                  {derivStep === 'eq'
                    ? 'Replay 1 → 5'
                    : derivStep === 4
                      ? 'Next Step (5/5)'
                      : `Next Step (${derivStep + 1}/5)`}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 6-Tab Switcher (Steps 1-4, 5. Important Equations, Laboratory Exercise) */}
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
              role="tablist"
              aria-label="Step through nonideal differential amplifier analysis, Important Equations, or Laboratory Exercise"
            >
              {NONIDEAL_STEPS.map((item) => {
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
                    {formatProseNotation(item.shortTitle, `t112-step-tab-${item.step}`)}
                  </button>
                );
              })}

              <button
                type="button"
                role="tab"
                aria-selected={derivStep === 'eq'}
                onClick={() => setDerivStep('eq')}
                className={`px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors text-center ${
                  derivStep === 'eq'
                    ? 'bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-[#1e3a5f]/50 hover:bg-slate-50'
                }`}
              >
                5. Important Equations
              </button>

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

            {derivStep === 'eq' ? (
              <div className="rounded-xl bg-white border border-indigo-200 p-4 sm:p-5 space-y-3">
                <div className="text-sm sm:text-base font-bold text-[#102a4c]">
                  Step 5 — Important Equations Summary
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-3 space-y-1 sm:col-span-2 lg:col-span-2">
                    <div className="text-[11px] font-semibold text-indigo-900">MOS Input Offset Voltage</div>
                    <KatexExpr latex="V_{OS(\mathrm{MOS})} = \frac{V_{OV}}{2}\!\left[\frac{\Delta R_D}{R_D} + \frac{\Delta(W/L)}{W/L}\right] + \Delta V_t" className="text-[13px] font-bold text-indigo-950" />
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 space-y-1">
                    <div className="text-[11px] font-semibold text-emerald-900">BJT Input Offset Voltage</div>
                    <KatexExpr latex="V_{OS(\mathrm{BJT})} = V_T\!\left(\frac{\Delta R_C}{R_C} + \frac{\Delta I_S}{I_S}\right)" className="text-[13px] font-bold text-emerald-950" />
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-600">Statistical RMS Offset</div>
                    <KatexExpr latex="V_{OS(\mathrm{rms})} = \sqrt{V_{OS1}^2 + V_{OS2}^2 + V_{OS3}^2}" className="text-[12.5px] font-bold text-[#102a4c]" />
                    <div className="text-[10.5px] text-slate-500">
                      <RichMathText text="VOS1, VOS2, VOS3: load, W/L (or `IS`), & ΔVt offsets" inline />
                    </div>
                  </div>
                  <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-3 space-y-1">
                    <div className="text-[11px] font-semibold text-rose-900">Input Bias Current (BJT)</div>
                    <KatexExpr latex="I_B = \frac{I_{B1} + I_{B2}}{2} \approx \frac{I_{EE}}{2(\beta + 1)}" className="text-[13px] font-bold text-rose-950" />
                  </div>
                  <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-3 space-y-1">
                    <div className="text-[11px] font-semibold text-rose-900">Input Offset Current (BJT)</div>
                    <KatexExpr latex="I_{OS} = |I_{B1} - I_{B2}| \approx I_B\,\frac{\Delta\beta}{\beta}" className="text-[13px] font-bold text-rose-950" />
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-3 space-y-1">
                    <div className="text-[11px] font-semibold text-amber-900">Matched-Source Bias Error</div>
                    <KatexExpr latex="\Delta V_{(\mathrm{bias})} = I_{OS}R_S" className="text-[14px] font-bold text-amber-950" />
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-600">Output Offset Voltage</div>
                    <KatexExpr latex="V_{OD} = A_d\,V_{OS(\mathrm{total})}" className="text-[14px] font-bold text-[#102a4c]" />
                  </div>
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 space-y-1">
                    <div className="text-[11px] font-semibold text-emerald-900">BJT Temperature Drift</div>
                    <KatexExpr latex="\frac{dV_{OS}}{dT} = \frac{V_{OS}}{T}" className="text-[14px] font-bold text-emerald-950" />
                  </div>
                </div>
              </div>
            ) : derivStep !== 'lab' ? (
              <>
                {/* Full-Width Projector-Clear Diagram */}
                <div className="rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
                  <div className="max-w-5xl mx-auto">
                    <NonidealDerivationSvg step={derivStep} />
                  </div>
                </div>

                {/* Active Step's Matching Derivation Card */}
            {NONIDEAL_STEPS.filter((item) => item.step === derivStep).map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-white border border-indigo-200 p-4 space-y-3"
              >
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  Step {item.step} — {formatProseNotation(item.heading, `t12-h-${item.step}`)}
                </div>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-800 leading-snug">
                  {item.bullets.map((pt) => (
                    <li key={pt}>
                      <RichMathText text={pt} inline />
                    </li>
                  ))}
                </ul>

                {/* Step 4: KaTeX Symbolic Derivations */}
                {derivStep === 4 && (
                  <div className="pt-3 border-t border-slate-200 space-y-4">
                    {/* Derivation 1: MOS Input-Referred Offset Voltage */}
                    <DerivationBoard
                      heading="1. MOS Input-Referred Offset Voltage"
                      subtitle="How resistor and MOSFET mismatches act like a small DC voltage at the input."
                      steps={[
                        {
                          label: 'Define input offset voltage VOS.',
                          equation: (
                            <KatexExpr
                              latex="V_{OS} = \frac{V_{OD}}{A_d}"
                              className="text-[16px] font-semibold"
                            />
                          ),
                          supportTitle: 'Zero-input test',
                          supportNote: 'This is the DC input voltage needed to force the output error VOD back to zero.',
                        },
                        {
                          label: 'Offset from drain-resistor mismatch ΔRD.',
                          equation: (
                            <KatexExpr
                              latex="V_{OS(R_D)} = \frac{(I_{SS}/2)\,\Delta R_D}{(I_{SS}/V_{OV})\,R_D} = \frac{V_{OV}}{2}\cdot\frac{\Delta R_D}{R_D}"
                              className="text-[14.5px] sm:text-[15.5px] font-semibold"
                            />
                          ),
                          supportTitle: 'Using VOD = (ISS/2)·ΔRD and Ad = gm·RD',
                          supportEquations: [
                            <KatexExpr key="gm" latex="g_m = \frac{I_{SS}}{V_{OV}}" className="text-[13px]" />,
                          ],
                          supportNote: 'Dividing the output mismatch by gain shows it scales with VOV/2.',
                        },
                        {
                          label: 'Add W/L and threshold voltage ΔVt mismatches.',
                          equation: (
                            <KatexExpr
                              latex="V_{OS(W/L)} = \frac{V_{OV}}{2}\cdot\frac{\Delta(W/L)}{W/L}, \quad V_{OS(V_t)} = \Delta V_t"
                              className="text-[14px] sm:text-[15px] font-semibold"
                            />
                          ),
                          supportTitle: 'Transistor mismatch terms',
                          supportNote: 'A threshold difference ΔVt appears directly at the input gate voltage.',
                        },
                        {
                          label: 'Find the typical total using the RMS sum.',
                          equation: (
                            <KatexExpr
                              latex="V_{OS(\mathrm{rms})} = \sqrt{V_{OS1}^2 + V_{OS2}^2 + V_{OS3}^2}"
                              className="text-[15px] sm:text-[16px] font-semibold"
                            />
                          ),
                          supportTitle: 'What VOS1, VOS2, VOS3 are (and why RMS is used)',
                          supportNote: 'Here VOS1 is the load-resistor offset (RD), VOS2 is the size offset (W/L), and VOS3 is the threshold offset (ΔVt). Adding them gives the worst case; RMS gives a typical combined offset when random errors may have opposite signs.',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <KatexExpr
                              latex="V_{OS(\mathrm{MOS})} = \frac{V_{OV}}{2}\!\left[\frac{\Delta R_D}{R_D} + \frac{\Delta(W/L)}{W/L}\right] + \Delta V_t"
                              className="text-[14px] sm:text-[15px] font-bold text-[#102a4c]"
                            />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          Using a lower <KatexExpr latex="V_{OV}" className="text-[12.5px]" /> reduces the resistor and <KatexExpr latex="W/L" className="text-[12.5px]" /> offset terms. Good device matching and larger gate area <KatexExpr latex="W \cdot L" className="text-[12.5px]" /> reduce <KatexExpr latex="\Delta V_t" className="text-[12.5px]" />.
                        </p>
                      }
                    />

                    {/* Derivation 2: BJT Offset Voltage & Thermal Drift */}
                    <DerivationBoard
                      heading="2. BJT Offset Voltage and Temperature Drift"
                      subtitle="Why BJT pairs have smaller offset voltage and how it changes with temperature."
                      steps={[
                        {
                          label: 'Offset from collector-resistor mismatch ΔRC.',
                          equation: (
                            <KatexExpr
                              latex="V_{OS(R_C)} = \frac{I_C\,\Delta R_C}{(I_C/V_T)\,R_C} = V_T\,\frac{\Delta R_C}{R_C}"
                              className="text-[15px] sm:text-[16px] font-semibold"
                            />
                          ),
                          supportTitle: 'Smaller multiplier than MOS',
                          supportNote: 'Here VT ≈ 25 mV is much smaller than VOV/2 (100–150 mV) in a typical MOSFET.',
                        },
                        {
                          label: 'Offset from transistor-area mismatch ΔIS.',
                          equation: (
                            <KatexExpr
                              latex="V_{OS(I_S)} = V_T\ln\!\left(\frac{I_{S1}}{I_{S2}}\right) \approx V_T\,\frac{\Delta I_S}{I_S}"
                              className="text-[15px] sm:text-[16px] font-semibold"
                            />
                          ),
                          supportTitle: 'Small-mismatch approximation',
                          supportNote: 'For small differences, ln(1 + x) ≈ x, giving a small shift in base-emitter voltage.',
                        },
                        {
                          label: 'Change of offset voltage with temperature.',
                          equation: (
                            <KatexExpr
                              latex="\frac{dV_{OS}}{dT} = \frac{d(kT/q)}{dT}\!\left(\frac{\Delta R_C}{R_C} + \frac{\Delta I_S}{I_S}\right) = \frac{V_{OS}}{T}"
                              className="text-[14.5px] sm:text-[15.5px] font-semibold"
                            />
                          ),
                          supportTitle: 'T is temperature in Kelvin',
                          supportNote: 'If VOS = 1 mV at room temperature (300 K), it drifts by about 3.3 µV for each 1 °C change.',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <KatexExpr latex="V_{OS(\mathrm{BJT})} = V_T\!\left(\frac{\Delta R_C}{R_C} + \frac{\Delta I_S}{I_S}\right)" className="text-[14.5px] font-bold text-[#102a4c]" />
                          </EqBox>
                          <EqBox variant="final">
                            <KatexExpr latex="\frac{dV_{OS}}{dT} = \frac{V_{OS}}{T}" className="text-[15px] font-bold text-[#102a4c]" />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          BJT pairs usually have lower <KatexExpr latex="V_{OS}" className="text-[12.5px]" /> than MOS pairs because <KatexExpr latex="V_T" className="text-[12.5px]" /> is small and there is no <KatexExpr latex="\Delta V_t" className="text-[12.5px]" /> term. Trimming <KatexExpr latex="V_{OS}" className="text-[12.5px]" /> near zero also keeps temperature drift small.
                        </p>
                      }
                    />

                    {/* Derivation 3: Input Bias & Offset Currents & Output Error */}
                    <DerivationBoard
                      heading="3. Input Bias Currents (IB, IOS) and Output Error (VOD)"
                      subtitle="Calculating the voltage drop caused by base currents and the final output DC error."
                      steps={[
                        {
                          label: 'Average input bias current IB (BJT pair).',
                          equation: (
                            <KatexExpr
                              latex="I_B = \frac{1}{2}(I_{B1} + I_{B2}) \approx \frac{I_{EE}}{2(\beta + 1)}"
                              className="text-[15px] sm:text-[16px] font-semibold"
                            />
                          ),
                          supportTitle: 'MOS input current is nearly zero',
                          supportNote: 'Each BJT base must draw DC current from the input circuit to stay turned on.',
                        },
                        {
                          label: 'Input offset current IOS.',
                          equation: (
                            <KatexExpr
                              latex="I_{OS} = |I_{B1} - I_{B2}| \approx I_B\,\frac{\Delta\beta}{\beta}"
                              className="text-[15px] sm:text-[16px] font-semibold"
                            />
                          ),
                          supportTitle: 'Difference between IB1 and IB2',
                          supportNote: 'Even with equal emitter currents, small differences in β make IB1 and IB2 slightly unequal.',
                        },
                        {
                          label: 'Input voltage error from source resistors.',
                          equation: (
                            <KatexExpr
                              latex="\Delta V_{(\mathrm{bias})} = I_{B1}R_{S1} - I_{B2}R_{S2} \;\xrightarrow{R_{S1}=R_{S2}=R_S}\; I_{OS}R_S"
                              className="text-[14px] sm:text-[15px] font-semibold"
                            />
                          ),
                          supportTitle: 'Equal source resistances',
                          supportNote: 'Making RS1 = RS2 cancels the large IB·RS drop and leaves only the smaller IOS·RS error.',
                        },
                        {
                          label: 'Output offset voltage VOD.',
                          equation: (
                            <KatexExpr
                              latex="V_{OD} = A_d \cdot V_{OS(\mathrm{total})}"
                              className="text-[15.5px] font-semibold"
                            />
                          ),
                          supportTitle: 'Effect of high gain',
                          supportNote: 'A few millivolts at the input can become several volts at the output when gain Ad is high.',
                        },
                      ]}
                      finalExpression={
                        <>
                          <EqBox variant="final">
                            <KatexExpr latex="\Delta V_{(\mathrm{bias})} = I_{OS}R_S" className="text-[15px] font-bold text-[#102a4c]" />
                          </EqBox>
                          <EqBox variant="final">
                            <KatexExpr latex="V_{OD} = A_d\,V_{OS(\mathrm{total})}" className="text-[15px] font-bold text-[#102a4c]" />
                          </EqBox>
                        </>
                      }
                      physicalInterpretation={
                        <p>
                          Keep the DC resistances seen by both inputs equal so the <KatexExpr latex="I_B R_S" className="text-[12.5px]" /> voltage drops cancel, leaving only the much smaller <KatexExpr latex="I_{OS} R_S" className="text-[12.5px]" /> error.
                        </p>
                      }
                    />
                  </div>
                )}
              </div>
            ))}
              </>
            ) : (
              <div
                id="t112-step3"
                className="rounded-xl bg-white border border-slate-200 overflow-hidden scroll-mt-20"
              >
                <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200">
                  <h4 className="text-base sm:text-lg font-bold text-[#102a4c]">
                    Laboratory Exercise: Offset Voltage and DC Error Budget
                  </h4>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Choose BJT or MOS, adjust mismatch and gain, and see how input offset voltage shifts the <MathFormula formula="±5 V" /> DC output.
                  </p>
                </div>

                <div className="p-4 sm:p-5 space-y-5">
          {/* Live Telemetry Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5">
              <div className="text-[11px] font-mono font-semibold text-indigo-700">
                WORST-CASE <MathFormula formula="VOS" />
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-indigo-900 tabular-nums">
                {lab.vosWorstMv.toFixed(2)} mV
              </div>
              <div className="text-xs font-mono text-indigo-700/90 tabular-nums">
                RMS Statistical: {lab.vosRmsMv.toFixed(2)} mV
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
              <div className="text-[11px] font-mono font-semibold text-emerald-700">
                OUTPUT OFFSET <MathFormula formula="VOD" />
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-emerald-900 tabular-nums">
                {lab.vodActualV.toFixed(2)} V
              </div>
              <div className="text-xs font-mono text-emerald-700/90 tabular-nums">
                {lab.isClipped
                  ? `Clipped (Ideal ${lab.vodIdealV.toFixed(1)} V)`
                  : `${lab.headroomPct.toFixed(0)}% of +5.0 V rail`}
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5">
              <div className="text-[11px] font-mono font-semibold text-amber-700">
                DOMINANT TERM
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-amber-900 tabular-nums">
                {Math.max(lab.term1Mv, lab.term2Mv, lab.term3Mv).toFixed(2)} mV
              </div>
              <div className="text-xs font-mono text-amber-800/90 truncate">
                {lab.term3Mv >= lab.term1Mv && lab.term3Mv >= lab.term2Mv
                  ? lab.term3Label
                  : lab.term1Mv >= lab.term2Mv
                    ? lab.term1Label
                    : lab.term2Label}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[11px] font-mono font-semibold text-slate-600">
                EST. THERMAL DRIFT
              </div>
              <div className="mt-1 text-xl font-bold font-mono text-slate-900 tabular-nums">
                {lab.driftUvPerC.toFixed(1)} µV/°C
              </div>
              <div className="text-xs font-mono text-slate-600 tabular-nums">
                {family === 'bjt' ? 'BJT VOS / 300 K' : 'MOS ΔVt(T) est.'}
              </div>
            </div>
          </div>

          {/* Live Offset Breakdown + Rail Headroom SVG */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-slate-800 inline-flex flex-wrap items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-600" />
                <span>
                  INPUT-REFERRED ERROR BUDGET ({family === 'bjt' ? 'BJT PAIR' : 'MOS PAIR'}) &amp; OUTPUT HEADROOM
                </span>
              </span>

              <div className="inline-flex items-center gap-1.5 font-mono font-semibold text-xs">
                {lab.statusTone === 'good' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle
                    className={`w-3.5 h-3.5 shrink-0 ${
                      lab.statusTone === 'bad' ? 'text-rose-600' : 'text-amber-600'
                    }`}
                  />
                )}
                <span
                  className={
                    lab.statusTone === 'good'
                      ? 'text-emerald-700'
                      : lab.statusTone === 'bad'
                        ? 'text-rose-700'
                        : 'text-amber-700'
                  }
                >
                  {lab.statusLabel}
                </span>
              </div>
            </div>

            <svg
              viewBox="0 0 680 226"
              className="w-full max-h-[260px] h-auto block mx-auto"
              role="img"
              aria-label="Bar chart breaking down input offset voltage contributions alongside amplified DC output headroom gauge against a 5 V supply rail"
            >
              {/* Left Panel: Offset Component Bars */}
              <rect x="24" y="20" width="424" height="186" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
              <text x="236" y="40" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                INPUT OFFSET CONTRIBUTIONS (mV)
              </text>

              {/* Baseline */}
              <line x1="48" y1="170" x2="424" y2="170" stroke="#0f172a" strokeWidth="1.8" />

              {/* Bar 1: Load Mismatch */}
              <rect x="64" y="56" width="66" height="114" rx="5" fill="#f1f5f9" />
              <rect
                x="64"
                y={170 - (lab.bar1Pct / 100) * 114}
                width="66"
                height={Math.max(3, (lab.bar1Pct / 100) * 114)}
                rx="5"
                fill="#4f46e5"
              />
              <text x="97" y={Math.max(52, 164 - (lab.bar1Pct / 100) * 114)} textAnchor="middle" fill="#3730a3" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {lab.term1Mv.toFixed(2)}
              </text>
              <text x="97" y="188" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {family === 'bjt' ? renderSvgNotation('ΔRC/RC', 10) : renderSvgNotation('ΔRD/RD', 10)}
              </text>

              {/* Bar 2: Device Mismatch */}
              <rect x="154" y="56" width="66" height="114" rx="5" fill="#f1f5f9" />
              <rect
                x="154"
                y={170 - (lab.bar2Pct / 100) * 114}
                width="66"
                height={Math.max(3, (lab.bar2Pct / 100) * 114)}
                rx="5"
                fill="#0284c7"
              />
              <text x="187" y={Math.max(52, 164 - (lab.bar2Pct / 100) * 114)} textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {lab.term2Mv.toFixed(2)}
              </text>
              <text x="187" y="188" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {family === 'bjt' ? renderSvgNotation('ΔIS/IS', 10) : renderSvgNotation('Δ(W/L)', 10)}
              </text>

              {/* Bar 3: Bias Current Error (BJT) or ΔVt (MOS) */}
              <rect x="244" y="56" width="66" height="114" rx="5" fill="#f1f5f9" />
              <rect
                x="244"
                y={170 - (lab.bar3Pct / 100) * 114}
                width="66"
                height={Math.max(3, (lab.bar3Pct / 100) * 114)}
                rx="5"
                fill="#d97706"
              />
              <text x="277" y={Math.max(52, 164 - (lab.bar3Pct / 100) * 114)} textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {lab.term3Mv.toFixed(2)}
              </text>
              <text x="277" y="188" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {family === 'bjt' ? renderSvgNotation('IB·ΔRS', 10) : renderSvgNotation('ΔVt', 10)}
              </text>

              {/* Bar 4: Total VOS */}
              <rect x="334" y="56" width="72" height="114" rx="5" fill="#f1f5f9" />
              <rect
                x="334"
                y={170 - (lab.barTotPct / 100) * 114}
                width="72"
                height={Math.max(3, (lab.barTotPct / 100) * 114)}
                rx="5"
                fill="#e11d48"
              />
              <text x="370" y={Math.max(52, 164 - (lab.barTotPct / 100) * 114)} textAnchor="middle" fill="#be123c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {lab.vosWorstMv.toFixed(2)}
              </text>
              <text x="370" y="188" textAnchor="middle" fill="#9f1239" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                Total {renderSvgNotation('VOS', 10.5)}
              </text>

              {/* Divider */}
              <line x1="468" y1="18" x2="468" y2="208" stroke="#cbd5e1" strokeWidth="1.4" strokeDasharray="4 4" />

              {/* Right Panel: Output Headroom Gauge (0 to +5.0 V Rail) */}
              <text x="574" y="34" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                OUTPUT OFFSET ({renderSvgNotation('VOD', 11)})
              </text>

              {/* +5 V Supply Rail Ceiling Line */}
              <line x1="504" y1="54" x2="644" y2="54" stroke="#b91c1c" strokeWidth="2.2" strokeDasharray="5 3" />
              <text x="644" y="49" textAnchor="end" fill="#b91c1c" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                +5.0 V RAIL
              </text>

              <rect x="536" y="54" width="76" height="116" rx="6" fill="#e2e8f0" />
              <rect
                x="536"
                y={170 - (lab.headroomPct / 100) * 116}
                width="76"
                height={Math.max(4, (lab.headroomPct / 100) * 116)}
                rx="6"
                fill={
                  lab.statusTone === 'good'
                    ? '#059669'
                    : lab.statusTone === 'warn'
                      ? '#d97706'
                      : '#e11d48'
                }
              />
              <text x="574" y="189" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {lab.vodActualV.toFixed(2)} V
              </text>
              <text x="574" y="205" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {lab.isClipped ? 'HIT +5 V LIMIT' : `${lab.headroomPct.toFixed(0)}% of +5 V`}
              </text>
            </svg>
          </div>

          {/* Interactive Controls Directly Below Plot */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-3.5 sm:p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-indigo-200/60">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="text-xs font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
                  PAIR TYPE:
                </div>
                <div
                  className="inline-flex items-center gap-1 p-0.5 bg-white border border-indigo-200 rounded-lg"
                  role="tablist"
                  aria-label="Choose BJT or MOS differential pair"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={family === 'bjt'}
                    onClick={() => {
                      setFamily('bjt');
                      setThirdParam(10);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      family === 'bjt'
                        ? 'bg-[#1e3a5f] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    BJT Pair (VT = 25 mV)
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={family === 'mos'}
                    onClick={() => {
                      setFamily('mos');
                      setThirdParam(4);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      family === 'mos'
                        ? 'bg-[#1e3a5f] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    MOS Pair (VOV = 250 mV)
                  </button>
                </div>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-white border border-indigo-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => applyPreset('precisionBjt')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Precision BJT
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('typicalMos')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Typical MOS IC
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('unmatchedBjt')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  Unmatched RS (BJT)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('railClip')}
                  className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors whitespace-nowrap"
                >
                  High-Gain Rail Clip
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t112-loadm">
                    Load Mismatch <MathFormula formula={family === 'bjt' ? 'ΔRC/RC' : 'ΔRD/RD'} />
                  </label>
                  <span className="font-mono font-bold text-indigo-700 tabular-nums">
                    {loadMismatchPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  id="t112-loadm"
                  type="range"
                  min={0}
                  max={5}
                  step={0.5}
                  value={loadMismatchPct}
                  onChange={(e) => setLoadMismatchPct(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t112-devm">
                    Device <MathFormula formula={family === 'bjt' ? 'ΔIS/IS' : 'Δ(W/L)'} />
                  </label>
                  <span className="font-mono font-bold text-sky-700 tabular-nums">
                    {devMismatchPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  id="t112-devm"
                  type="range"
                  min={0}
                  max={5}
                  step={0.5}
                  value={devMismatchPct}
                  onChange={(e) => setDevMismatchPct(parseFloat(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t112-third">
                    {family === 'bjt' ? (
                      <>
                        Base Imbalance <MathFormula formula="ΔRS" />
                      </>
                    ) : (
                      <>
                        Threshold <MathFormula formula="ΔVt" />
                      </>
                    )}
                  </label>
                  <span className="font-mono font-bold text-amber-700 tabular-nums">
                    {family === 'bjt'
                      ? `${thirdParam.toFixed(0)} kΩ`
                      : `${thirdParam.toFixed(1)} mV`}
                  </span>
                </div>
                <input
                  id="t112-third"
                  type="range"
                  min={0}
                  max={family === 'bjt' ? 50 : 10}
                  step={family === 'bjt' ? 2 : 0.5}
                  value={thirdParam}
                  onChange={(e) => setThirdParam(parseFloat(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <label htmlFor="t112-ad">
                    DC Diff Gain <MathFormula formula="Ad" />
                  </label>
                  <span className="font-mono font-bold text-emerald-700 tabular-nums">
                    {adGain} V/V
                  </span>
                </div>
                <input
                  id="t112-ad"
                  type="range"
                  min={20}
                  max={1000}
                  step={20}
                  value={adGain}
                  onChange={(e) => setAdGain(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-600"
                />
              </div>
            </div>

            {/* Live Explanation & Observe Callout */}
            <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <strong className="text-[#102a4c] mr-1">Observe:</strong>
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
