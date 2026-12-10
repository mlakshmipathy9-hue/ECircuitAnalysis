import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Flame,
  Layers,
  MessageSquare,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
  Zap,
} from 'lucide-react';
import { MathFormula, RichMathText, renderSvgNotation } from './MathFormula';

interface Topic4CouplingSchemesProps {
  onAskTutor: (prompt: string) => void;
}

type CouplingSchemeId = 'rc' | 'transformer' | 'direct';

interface CouplingSchemeSpec {
  id: CouplingSchemeId;
  shortName: string;
  fullName: string;
  element: string;
  accent: 'indigo' | 'amber' | 'emerald';
  tagline: string;
  simpleBullets: string[];
  dcBehavior: string[];
  acBehavior: string[];
  keyFormula: string;
  strengths: string[];
  limitations: string[];
  applications: string;
}

const COUPLING_SCHEMES: CouplingSchemeSpec[] = [
  {
    id: 'rc',
    shortName: '1. RC Coupling',
    fullName: 'RC (Capacitive) Coupling',
    element: 'Series Coupling Capacitor (`CC`) + Collector Resistor (`RC1`)',
    accent: 'indigo',
    tagline:
      'Blocks DC completely while passing midband AC—the standard workhorse for discrete audio and general-purpose voltage amplifiers.',
    simpleBullets: [
      'Uses a coupling capacitor (`CC`).',
      'Blocks DC and passes AC signals.',
      'Low cost with flat midband response (cannot amplify DC).',
    ],
    dcBehavior: [
      '`CC` acts as an open circuit at DC (`f = 0 Hz`).',
      'Blocks Stage 1 DC voltage from reaching Stage 2.',
      'Each stage keeps an independent `Q`-point.',
    ],
    acBehavior: [
      '`CC` acts as a short circuit at midband AC.',
      'Passes the AC signal directly to Stage 2.',
      'Gives flat gain across midband/audio frequencies.',
    ],
    keyFormula: 'fL = 1 / [ 2π · (RC1 + Ri2) · CC ]',
    strengths: [
      'Compact, lightweight, and lowest cost among discrete coupling schemes.',
      'Wide, flat midband frequency response with very low waveform distortion.',
      'Independent DC biasing: each transistor stage can be biased separately.',
    ],
    limitations: [
      'Cannot amplify DC (`0 Hz`) or ultra-low-frequency signals because `CC` blocks DC.',
      'Poor impedance matching when driving low-resistance loads (such as an `8 Ω` speaker).',
      'Large capacitors (`µF`) cannot be fabricated inside monolithic silicon ICs.',
    ],
    applications: 'Discrete audio preamplifiers, voltage-gain stages, stereo tone & microphone amplifiers.',
  },
  {
    id: 'transformer',
    shortName: '2. Transformer Coupling',
    fullName: 'Transformer (Inductive) Coupling',
    element: 'Inter-Stage Coupling Transformer (`N1 : N2` Primary & Secondary Windings)',
    accent: 'amber',
    tagline:
      'Transfers AC via magnetic flux while providing galvanic DC isolation AND active impedance matching to maximize power transfer.',
    simpleBullets: [
      'Uses an inter-stage transformer (`N1 : N2`).',
      'Isolates DC and transfers AC magnetically.',
      'Provides impedance matching & high power transfer (bulky & costly).',
    ],
    dcBehavior: [
      'Complete DC isolation between primary and secondary.',
      'Stage 1 DC bias cannot disturb Stage 2.',
      'Low primary winding resistance saves DC power.',
    ],
    acBehavior: [
      'Transfers AC magnetically via turns ratio (`N1 : N2`).',
      'Matches high transistor output to a low load (`RL`).',
      'Maximizes AC power transfer to the load.',
    ],
    keyFormula: "R'L = (N1 / N2)² · RL = a² · RL",
    strengths: [
      'Excellent impedance matching—achieves maximum power transfer (`R\'L = Ro`) to low-resistance loads.',
      'Doubles Class A power efficiency (up to `50%` theoretical vs. `25%` for resistor-loaded Class A).',
      'Galvanic isolation protects load and separates ground references cleanly.',
    ],
    limitations: [
      'Bulky, heavy, and expensive—completely unsuitable for monolithic IC integration.',
      'Narrow frequency response: low `XL = 2πf·L` drops bass gain; winding capacitance & core losses cut high frequencies.',
      'Susceptible to electromagnetic hum pickup and magnetic core saturation.',
    ],
    applications: 'Radio Frequency (RF) / Intermediate Frequency (IF) tuned radio stages, impedance-matched audio power stages, industrial isolation amplifiers.',
  },
  {
    id: 'direct',
    shortName: '3. Direct Coupling',
    fullName: 'Direct (DC) Coupling',
    element: 'Direct Conductive Wire (No Coupling Capacitor or Transformer)',
    accent: 'emerald',
    tagline:
      'Zero reactive coupling components—amplifies all the way down to DC (`0 Hz`) and serves as the universal architecture of modern Op-Amps and ICs.',
    simpleBullets: [
      'Direct wire connection (no capacitor or transformer).',
      'Passes both DC (`0 Hz`) and AC signals.',
      'Ideal for ICs and Op-Amps (sensitive to thermal drift).',
    ],
    dcBehavior: [
      'No DC isolation—Stage 1 DC passes directly to Stage 2.',
      'Bias voltages of stages interact directly.',
      'Uses level shifting or differential pairs to keep `Q`-points active.',
    ],
    acBehavior: [
      'Passes both DC (`0 Hz`) and AC signals cleanly.',
      'No lower cutoff frequency (`fL = 0 Hz`).',
      'High-frequency drop comes only from internal capacitances (`Cπ, Cµ`).',
    ],
    keyFormula: 'ΔVo = |Av1 · Av2| · ΔVBE   (ΔVBE ≈ −2 mV/°C)',
    strengths: [
      'True DC (`0 Hz`) and ultra-low-frequency amplification (thermocouples, ECG, strain gauges).',
      'Zero bulky capacitors or inductors—ideal for monolithic silicon ICs and Op-Amps.',
      'No low-frequency phase shift or bass roll-off (`fL = 0 Hz`).',
    ],
    limitations: [
      'Severe thermal DC drift: tiny temperature shifts in `VBE` (`−2 mV/°C`) get amplified by every following stage.',
      'Stage DC bias voltages interact directly—requires careful level shifting or differential-pair balancing.',
      'Any DC offset at the input appears amplified at the output unless canceled.',
    ],
    applications: 'Monolithic IC Op-Amps, instrumentation & biomedical (ECG/EEG) amplifiers, servo & sensor drivers.',
  },
];

interface ComparisonRow {
  criterion: string;
  rc: string;
  transformer: string;
  direct: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    criterion: 'Coupling Element',
    rc: 'Capacitor (`CC`) + resistor (`RC`)',
    transformer: 'Step-down / step-up transformer (`N1 : N2`)',
    direct: 'Direct wire (plus level shifter / diff pair)',
  },
  {
    criterion: 'DC Isolation Between Stages',
    rc: 'Yes — complete DC blocking',
    transformer: 'Yes — galvanic magnetic isolation',
    direct: 'No — DC voltages couple directly',
  },
  {
    criterion: 'DC (`0 Hz`) Amplification',
    rc: 'No (`XC → ∞` blocks DC)',
    transformer: 'No (zero flux change at DC)',
    direct: 'Yes — flat gain all the way to `0 Hz`',
  },
  {
    criterion: 'Frequency Response Shape',
    rc: 'Excellent flat midband; rolls off below `fL` and above `fH`',
    transformer: 'Narrower band; poor bass (low `XL`) & high-`f` core losses',
    direct: 'Best low-frequency band (`0 Hz` to `fH`); no `fL`',
  },
  {
    criterion: 'Impedance Matching',
    rc: 'Poor for low-resistance loads',
    transformer: 'Excellent via `R\'L = (N1 / N2)² · RL`',
    direct: 'Good (uses emitter-follower output buffer)',
  },
  {
    criterion: 'Thermal Drift Sensitivity',
    rc: 'Low (DC drift blocked between stages)',
    transformer: 'Low (DC drift isolated by windings)',
    direct: 'High (`ΔVBE` drift amplified; requires diff-pair)',
  },
  {
    criterion: 'Size, Weight & Cost',
    rc: 'Compact, lightweight, lowest cost',
    transformer: 'Bulky, heavy, highest cost',
    direct: 'Smallest & cheapest inside ICs',
  },
  {
    criterion: 'Monolithic IC Suitability',
    rc: 'Poor (`µF` capacitors consume huge silicon area)',
    transformer: 'Impossible on standard silicon chips',
    direct: 'Universal standard for Op-Amps & analog ICs',
  },
];

interface ConceptCheckQ {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}

const TOPIC4_QUESTIONS: ConceptCheckQ[] = [
  {
    id: 'q1-dc-sensor',
    prompt:
      'A biomedical engineer must amplify a slow `0.05 Hz` to `2 Hz` sensor signal (nearly DC). Which coupling scheme is mandatory between stages?',
    options: [
      { id: 'a', label: 'RC coupling with a small `0.1 µF` capacitor' },
      { id: 'b', label: 'Transformer coupling with a `10:1` turns ratio' },
      { id: 'c', label: 'Direct (DC) coupling using balanced differential stages' },
      { id: 'd', label: 'Any coupling scheme works equally well at `0 Hz`' },
    ],
    correctId: 'c',
    explanation:
      'At `f → 0 Hz`, an RC coupling capacitor becomes an open circuit (`XC → ∞`) and a transformer produces zero induced secondary voltage (no changing magnetic flux). Only **Direct Coupling** passes DC and ultra-low frequencies without attenuation.',
  },
  {
    id: 'q2-xfmr-turns',
    prompt:
      'An output transistor requires an effective collector load of `R\'L = 2 kΩ` for maximum power transfer, but must drive an `RL = 8 Ω` loudspeaker. What transformer turns ratio `a = N1 / N2` is required?',
    options: [
      { id: 'a', label: '`a = 250 : 1`' },
      { id: 'b', label: '`a ≈ 15.8 : 1` (since `√(2000 / 8) = √250 ≈ 15.8`)' },
      { id: 'c', label: '`a = 8 : 1`' },
      { id: 'd', label: '`a = 4 : 1`' },
    ],
    correctId: 'b',
    explanation:
      'Impedance reflects by the square of the turns ratio: `R\'L = (N1 / N2)² · RL = a² · RL`. Solving for `a` gives `a = √(R\'L / RL) = √(2000 / 8) = √250 ≈ 15.8 : 1`.',
  },
  {
    id: 'q3-rc-cap',
    prompt:
      'In a 2-stage RC-coupled amplifier, if you double the coupling capacitor `CC` from `4.7 µF` to `10 µF` (keeping `RC1` and `Ri2` fixed), what happens to the lower cutoff frequency `fL`?',
    options: [
      { id: 'a', label: '`fL` roughly doubles, cutting off more bass frequencies.' },
      { id: 'b', label: '`fL` roughly halves, extending the amplifier’s low-frequency response.' },
      { id: 'c', label: 'Midband gain `Avmid` doubles.' },
      { id: 'd', label: 'The upper cutoff frequency `fH` halves.' },
    ],
    correctId: 'b',
    explanation:
      'Because `fL = 1 / [2π · (RC1 + Ri2) · CC]`, increasing `CC` lowers `fL` inversely—allowing lower bass frequencies to pass before capacitive reactance `XC` rolls off the gain. Midband gain and `fH` remain unaffected.',
  },
  {
    id: 'q4-ic-direct',
    prompt:
      'Why do monolithic Operational Amplifiers (ICs) rely almost exclusively on Direct Coupling, and what major drawback must their designers overcome?',
    options: [
      { id: 'a', label: 'Capacitors & inductors take huge silicon area; drawback is amplified DC thermal drift (`ΔVBE`).' },
      { id: 'b', label: 'Direct coupling gives galvanic isolation; drawback is transformer core hum.' },
      { id: 'c', label: 'Direct coupling blocks DC bias automatically; drawback is poor bass response.' },
      { id: 'd', label: 'Direct coupling lowers power consumption; drawback is inability to amplify AC.' },
    ],
    correctId: 'a',
    explanation:
      'Large microfarad capacitors and magnetic transformers cannot fit on a silicon die, making **Direct Coupling** mandatory for ICs. Its main challenge—amplified thermal DC drift (`ΔVBE ≈ −2 mV/°C`)—is solved using matched differential-pair input stages.',
  },
];

/* ============================================================================
 * 2-STAGE COUPLING CIRCUIT SCHEMATIC SVG (CLEAN TEXTBOOK DIAGRAMS)
 * ==========================================================================*/
const CouplingSchematicSvg: React.FC<{ scheme: CouplingSchemeId }> = ({ scheme }) => {
  if (scheme === 'rc') {
    return (
      <svg
        viewBox="0 0 680 295"
        className="w-full h-auto block"
        role="img"
        aria-label="Complete two-stage voltage-divider biased RC-coupled BJT amplifier schematic with Cin, R1, R2, Q1, RC1, RE1, CE1, inter-stage coupling capacitor CC, R3, R4, Q2, RC2, RE2, CE2, and Cout"
      >
        {/* Top +VCC rail */}
        <line x1="108" y1="24" x2="588" y2="24" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="596" y="28" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('VCC', 11.5)}
        </text>

        {/* Bottom GND rail & ground symbol */}
        <line x1="34" y1="266" x2="616" y2="266" stroke="#334155" strokeWidth="2" />
        <line x1="336" y1="266" x2="336" y2="276" stroke="#334155" strokeWidth="1.8" />
        <line x1="324" y1="276" x2="348" y2="276" stroke="#334155" strokeWidth="1.8" />
        <line x1="329" y1="281" x2="343" y2="281" stroke="#334155" strokeWidth="1.6" />
        <line x1="333" y1="286" x2="339" y2="286" stroke="#334155" strokeWidth="1.4" />
        <text x="624" y="270" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          GND
        </text>

        {/* Stage 1 & Stage 2 background framing */}
        <rect x="92" y="34" width="166" height="222" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.1" />
        <text x="175" y="48" textAnchor="middle" fill="#64748b" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          STAGE 1 (CE)
        </text>

        <rect x="374" y="34" width="164" height="222" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.1" />
        <text x="456" y="48" textAnchor="middle" fill="#64748b" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          STAGE 2 (CE)
        </text>

        {/* Input AC source vi */}
        <circle cx="46" cy="152" r="14" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
        <path d="M 38 152 Q 42 145 46 152 T 54 152" fill="none" stroke="#4f46e5" strokeWidth="1.6" />
        <line x1="46" y1="166" x2="46" y2="266" stroke="#334155" strokeWidth="1.6" />
        <text x="46" y="131" textAnchor="middle" fill="#4f46e5" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 10.5)}
        </text>

        {/* Input Coupling Capacitor Cin */}
        <line x1="60" y1="152" x2="77" y2="152" stroke="#4f46e5" strokeWidth="2" />
        <line x1="77" y1="139" x2="77" y2="165" stroke="#0284c7" strokeWidth="2.8" />
        <line x1="85" y1="139" x2="85" y2="165" stroke="#0284c7" strokeWidth="2.8" />
        <line x1="85" y1="152" x2="116" y2="152" stroke="#334155" strokeWidth="1.8" />
        <text x="81" y="131" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cin', 9.5)}
        </text>

        {/* Stage 1 Voltage-Divider Bias R1, R2 */}
        <circle cx="116" cy="24" r="3" fill="#b91c1c" />
        <line x1="116" y1="24" x2="116" y2="58" stroke="#334155" strokeWidth="1.6" />
        <rect x="108" y="58" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
        <text x="103" y="81" textAnchor="end" fill="#334155" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R1', 9.5)}
        </text>
        <line x1="116" y1="96" x2="116" y2="152" stroke="#334155" strokeWidth="1.6" />
        <circle cx="116" cy="152" r="3.2" fill="#0f172a" />
        <line x1="116" y1="152" x2="116" y2="188" stroke="#334155" strokeWidth="1.6" />
        <rect x="108" y="188" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
        <text x="103" y="211" textAnchor="end" fill="#334155" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2', 9.5)}
        </text>
        <line x1="116" y1="226" x2="116" y2="266" stroke="#334155" strokeWidth="1.6" />

        {/* Q1 Collector Resistor RC1 */}
        <circle cx="192" cy="24" r="3" fill="#b91c1c" />
        <line x1="192" y1="24" x2="192" y2="58" stroke="#334155" strokeWidth="1.8" />
        <rect x="184" y="58" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
        <text x="206" y="81" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC1', 10)}
        </text>
        <line x1="192" y1="96" x2="192" y2="134" stroke="#334155" strokeWidth="1.8" />

        {/* Q1 NPN BJT */}
        <line x1="116" y1="152" x2="164" y2="152" stroke="#334155" strokeWidth="1.8" />
        <circle cx="174" cy="152" r="22" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
        <line x1="164" y1="139" x2="164" y2="165" stroke="#0f172a" strokeWidth="2.8" />
        <line x1="164" y1="145" x2="192" y2="134" stroke="#334155" strokeWidth="1.8" />
        <line x1="164" y1="159" x2="192" y2="170" stroke="#334155" strokeWidth="1.8" />
        <polygon points="189,169 179.7,169 182.3,162.4" fill="#0f172a" />
        <text x="150" y="133" textAnchor="end" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 10.5)}
        </text>

        {/* Q1 Emitter Resistor RE1 & Bypass Capacitor CE1 */}
        <line x1="192" y1="170" x2="192" y2="196" stroke="#334155" strokeWidth="1.8" />
        <circle cx="192" cy="184" r="3" fill="#0f172a" />
        <rect x="184" y="196" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
        <text x="178" y="219" textAnchor="end" fill="#475569" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE1', 9.5)}
        </text>
        <line x1="192" y1="234" x2="192" y2="266" stroke="#334155" strokeWidth="1.8" />
        <line x1="192" y1="184" x2="232" y2="184" stroke="#334155" strokeWidth="1.6" />
        <line x1="232" y1="184" x2="232" y2="210" stroke="#334155" strokeWidth="1.6" />
        <line x1="221" y1="210" x2="243" y2="210" stroke="#059669" strokeWidth="2.6" />
        <line x1="221" y1="218" x2="243" y2="218" stroke="#059669" strokeWidth="2.6" />
        <line x1="232" y1="218" x2="232" y2="266" stroke="#334155" strokeWidth="1.6" />
        <text x="245" y="218" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CE1', 9.5)}
        </text>

        {/* Inter-Stage Coupling Capacitor CC Highlight Box */}
        <rect x="266" y="76" width="94" height="76" rx="9" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.8" strokeDasharray="5 3" />
        <text x="313" y="92" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          COUPLING CAP
        </text>

        {/* Q1 Collector -> CC -> Stage 2 Base Node */}
        <circle cx="192" cy="118" r="3.5" fill="#4f46e5" />
        <line x1="192" y1="118" x2="307" y2="118" stroke="#4f46e5" strokeWidth="2.4" />
        <line x1="307" y1="103" x2="307" y2="133" stroke="#4f46e5" strokeWidth="3.2" />
        <line x1="319" y1="103" x2="319" y2="133" stroke="#4f46e5" strokeWidth="3.2" />
        <polyline points="319,118 368,118 368,152 394,152" fill="none" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="313" y="146" textAnchor="middle" fill="#312e81" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC', 11)}
        </text>

        <text x="313" y="172" textAnchor="middle" fill="#b91c1c" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          DC Blocked ({renderSvgNotation('XC → ∞', 9)})
        </text>
        <text x="313" y="187" textAnchor="middle" fill="#059669" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC Passed ({renderSvgNotation('XC ≈ 0 Ω', 9)})
        </text>

        {/* Stage 2 Independent Voltage-Divider Bias R3, R4 */}
        <circle cx="394" cy="24" r="3" fill="#b91c1c" />
        <line x1="394" y1="24" x2="394" y2="58" stroke="#334155" strokeWidth="1.6" />
        <rect x="386" y="58" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
        <text x="408" y="81" fill="#334155" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R3', 9.5)}
        </text>
        <line x1="394" y1="96" x2="394" y2="152" stroke="#334155" strokeWidth="1.6" />
        <circle cx="394" cy="152" r="3.2" fill="#0f172a" />
        <line x1="394" y1="152" x2="394" y2="188" stroke="#334155" strokeWidth="1.6" />
        <rect x="386" y="188" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
        <text x="408" y="211" fill="#334155" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R4', 9.5)}
        </text>
        <line x1="394" y1="226" x2="394" y2="266" stroke="#334155" strokeWidth="1.6" />

        {/* Q2 Collector Resistor RC2 */}
        <circle cx="470" cy="24" r="3" fill="#b91c1c" />
        <line x1="470" y1="24" x2="470" y2="58" stroke="#334155" strokeWidth="1.8" />
        <rect x="462" y="58" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
        <text x="484" y="81" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RC2', 10)}
        </text>
        <line x1="470" y1="96" x2="470" y2="134" stroke="#334155" strokeWidth="1.8" />

        {/* Q2 NPN BJT */}
        <line x1="394" y1="152" x2="442" y2="152" stroke="#334155" strokeWidth="1.8" />
        <circle cx="452" cy="152" r="22" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
        <line x1="442" y1="139" x2="442" y2="165" stroke="#0f172a" strokeWidth="2.8" />
        <line x1="442" y1="145" x2="470" y2="134" stroke="#334155" strokeWidth="1.8" />
        <line x1="442" y1="159" x2="470" y2="170" stroke="#334155" strokeWidth="1.8" />
        <polygon points="467,169 457.7,169 460.3,162.4" fill="#0f172a" />
        <text x="428" y="133" textAnchor="end" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 10.5)}
        </text>

        {/* Q2 Emitter Resistor RE2 & Bypass Capacitor CE2 */}
        <line x1="470" y1="170" x2="470" y2="196" stroke="#334155" strokeWidth="1.8" />
        <circle cx="470" cy="184" r="3" fill="#0f172a" />
        <rect x="462" y="196" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
        <text x="456" y="219" textAnchor="end" fill="#475569" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE2', 9.5)}
        </text>
        <line x1="470" y1="234" x2="470" y2="266" stroke="#334155" strokeWidth="1.8" />
        <line x1="470" y1="184" x2="510" y2="184" stroke="#334155" strokeWidth="1.6" />
        <line x1="510" y1="184" x2="510" y2="210" stroke="#334155" strokeWidth="1.6" />
        <line x1="499" y1="210" x2="521" y2="210" stroke="#059669" strokeWidth="2.6" />
        <line x1="499" y1="218" x2="521" y2="218" stroke="#059669" strokeWidth="2.6" />
        <line x1="510" y1="218" x2="510" y2="266" stroke="#334155" strokeWidth="1.6" />
        <text x="523" y="218" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CE2', 9.5)}
        </text>

        {/* Output Coupling Capacitor Cout & Output vo */}
        <circle cx="470" cy="118" r="3.5" fill="#059669" />
        <line x1="470" y1="118" x2="564" y2="118" stroke="#059669" strokeWidth="2.2" />
        <line x1="564" y1="105" x2="564" y2="131" stroke="#0284c7" strokeWidth="2.8" />
        <line x1="572" y1="105" x2="572" y2="131" stroke="#0284c7" strokeWidth="2.8" />
        <line x1="572" y1="118" x2="624" y2="118" stroke="#059669" strokeWidth="2.2" />
        <polygon points="619,113 619,123 629,118" fill="#059669" />
        <text x="568" y="97" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cout', 9.5)}
        </text>
        <text x="635" y="122" fill="#059669" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 11.5)}
        </text>
      </svg>
    );
  }

  if (scheme === 'transformer') {
    return (
      <svg
        viewBox="0 0 680 295"
        className="w-full h-auto block"
        role="img"
        aria-label="Complete transformer-coupled BJT amplifier schematic showing voltage-divider biased Q1 driving transformer primary N1 connected to +VCC and secondary N2 connected cleanly to load RL with galvanic isolation"
      >
        {/* Top +VCC rail */}
        <line x1="118" y1="24" x2="394" y2="24" stroke="#b91c1c" strokeWidth="2.2" />
        <text x="404" y="28" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('VCC', 11.5)}
        </text>

        {/* Bottom GND rail & ground symbol */}
        <line x1="34" y1="266" x2="616" y2="266" stroke="#334155" strokeWidth="2" />
        <line x1="340" y1="266" x2="340" y2="276" stroke="#334155" strokeWidth="1.8" />
        <line x1="328" y1="276" x2="352" y2="276" stroke="#334155" strokeWidth="1.8" />
        <line x1="333" y1="281" x2="347" y2="281" stroke="#334155" strokeWidth="1.6" />
        <line x1="337" y1="286" x2="343" y2="286" stroke="#334155" strokeWidth="1.4" />
        <text x="624" y="270" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          GND
        </text>

        {/* Stage 1 Driver framing */}
        <rect x="98" y="34" width="188" height="222" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.1" />
        <text x="192" y="48" textAnchor="middle" fill="#64748b" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          DRIVER STAGE (Q1)
        </text>

        {/* Input AC source vi */}
        <circle cx="46" cy="160" r="14" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
        <path d="M 38 160 Q 42 153 46 160 T 54 160" fill="none" stroke="#4f46e5" strokeWidth="1.6" />
        <line x1="46" y1="174" x2="46" y2="266" stroke="#334155" strokeWidth="1.6" />
        <text x="46" y="139" textAnchor="middle" fill="#4f46e5" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 10.5)}
        </text>

        {/* Input Coupling Capacitor Cin */}
        <line x1="60" y1="160" x2="80" y2="160" stroke="#4f46e5" strokeWidth="2" />
        <line x1="80" y1="147" x2="80" y2="173" stroke="#0284c7" strokeWidth="2.8" />
        <line x1="88" y1="147" x2="88" y2="173" stroke="#0284c7" strokeWidth="2.8" />
        <line x1="88" y1="160" x2="126" y2="160" stroke="#334155" strokeWidth="1.8" />
        <text x="84" y="139" textAnchor="middle" fill="#0369a1" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Cin', 9.5)}
        </text>

        {/* Voltage-Divider Bias R1, R2 */}
        <circle cx="126" cy="24" r="3" fill="#b91c1c" />
        <line x1="126" y1="24" x2="126" y2="62" stroke="#334155" strokeWidth="1.6" />
        <rect x="118" y="62" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
        <text x="112" y="85" textAnchor="end" fill="#334155" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R1', 9.5)}
        </text>
        <line x1="126" y1="100" x2="126" y2="160" stroke="#334155" strokeWidth="1.6" />
        <circle cx="126" cy="160" r="3.2" fill="#0f172a" />
        <line x1="126" y1="160" x2="126" y2="194" stroke="#334155" strokeWidth="1.6" />
        <rect x="118" y="194" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
        <text x="112" y="217" textAnchor="end" fill="#334155" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2', 9.5)}
        </text>
        <line x1="126" y1="232" x2="126" y2="266" stroke="#334155" strokeWidth="1.6" />

        {/* Q1 NPN BJT */}
        <line x1="126" y1="160" x2="180" y2="160" stroke="#334155" strokeWidth="1.8" />
        <circle cx="190" cy="160" r="22" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
        <line x1="180" y1="147" x2="180" y2="173" stroke="#0f172a" strokeWidth="2.8" />
        <line x1="180" y1="153" x2="208" y2="142" stroke="#334155" strokeWidth="1.8" />
        <line x1="180" y1="167" x2="208" y2="178" stroke="#334155" strokeWidth="1.8" />
        <polygon points="205,177 195.7,177 198.3,170.4" fill="#0f172a" />
        <text x="166" y="140" textAnchor="end" fill="#0f172a" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 10.5)}
        </text>

        {/* Q1 Emitter Resistor RE1 & Bypass Capacitor CE1 */}
        <line x1="208" y1="178" x2="208" y2="200" stroke="#334155" strokeWidth="1.8" />
        <circle cx="208" cy="190" r="3" fill="#0f172a" />
        <rect x="200" y="200" width="16" height="36" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
        <text x="194" y="222" textAnchor="end" fill="#475569" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE1', 9.5)}
        </text>
        <line x1="208" y1="236" x2="208" y2="266" stroke="#334155" strokeWidth="1.8" />
        <line x1="208" y1="190" x2="252" y2="190" stroke="#334155" strokeWidth="1.6" />
        <line x1="252" y1="190" x2="252" y2="214" stroke="#334155" strokeWidth="1.6" />
        <line x1="241" y1="214" x2="263" y2="214" stroke="#059669" strokeWidth="2.6" />
        <line x1="241" y1="222" x2="263" y2="222" stroke="#059669" strokeWidth="2.6" />
        <line x1="252" y1="222" x2="252" y2="266" stroke="#334155" strokeWidth="1.6" />
        <text x="266" y="222" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CE1', 9.5)}
        </text>

        {/* Coupling Transformer Highlight Box */}
        <rect x="304" y="50" width="166" height="162" rx="10" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="5 3" />
        <text x="387" y="66" textAnchor="middle" fill="#b45309" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          TRANSFORMER ({renderSvgNotation('N1 : N2', 9.5)})
        </text>

        {/* Primary Winding N1: Top to +VCC, Bottom directly to Q1 Collector */}
        <circle cx="354" cy="24" r="3" fill="#b91c1c" />
        <line x1="354" y1="24" x2="354" y2="78" stroke="#b45309" strokeWidth="2.2" />
        <path
          d="M 354 78 C 370 78, 370 94, 354 94 C 370 94, 370 110, 354 110 C 370 110, 370 126, 354 126 C 370 126, 370 142, 354 142"
          fill="none"
          stroke="#d97706"
          strokeWidth="2.6"
        />
        <line x1="208" y1="142" x2="354" y2="142" stroke="#d97706" strokeWidth="2.2" />
        <circle cx="343" cy="84" r="2.8" fill="#92400e" />
        <text x="336" y="114" textAnchor="end" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('N1', 10.5)}
        </text>

        {/* Laminated Iron Core Bars */}
        <line x1="382" y1="76" x2="382" y2="144" stroke="#78350f" strokeWidth="2.4" />
        <line x1="390" y1="76" x2="390" y2="144" stroke="#78350f" strokeWidth="2.4" />

        {/* Secondary Winding N2 */}
        <path
          d="M 418 78 C 402 78, 402 94, 418 94 C 402 94, 402 110, 418 110 C 402 110, 402 126, 418 126 C 402 126, 402 142, 418 142"
          fill="none"
          stroke="#059669"
          strokeWidth="2.6"
        />
        <circle cx="429" cy="84" r="2.8" fill="#065f46" />
        <text x="436" y="114" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('N2', 10.5)}
        </text>

        {/* Reflected Impedance & Isolation Notes */}
        <text x="387" y="172" textAnchor="middle" fill="#92400e" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'L = (N1/N2)² · RL", 9.5)}
        </text>
        <text x="387" y="192" textAnchor="middle" fill="#047857" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Galvanic DC Isolation
        </text>

        {/* Secondary Closed Loop to Load RL (Zero Gaps) + Ground Return */}
        <line x1="418" y1="78" x2="542" y2="78" stroke="#059669" strokeWidth="2.2" />
        <circle cx="542" cy="78" r="3.4" fill="#059669" />
        <line x1="542" y1="78" x2="542" y2="90" stroke="#059669" strokeWidth="2.2" />
        <rect x="532" y="90" width="20" height="40" rx="3" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
        <line x1="542" y1="130" x2="542" y2="142" stroke="#059669" strokeWidth="2.2" />
        <line x1="418" y1="142" x2="542" y2="142" stroke="#059669" strokeWidth="2.2" />
        <circle cx="542" cy="142" r="3.2" fill="#334155" />
        <line x1="542" y1="142" x2="542" y2="266" stroke="#334155" strokeWidth="1.8" />

        <text x="560" y="109" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 10.5)}
        </text>
        <text x="560" y="123" fill="#047857" fontSize="8.8" fontFamily="IBM Plex Mono, monospace">
          Load /
        </text>
        <text x="560" y="134" fill="#047857" fontSize="8.8" fontFamily="IBM Plex Mono, monospace">
          Stage 2
        </text>

        {/* Output Terminal vo */}
        <line x1="542" y1="78" x2="622" y2="78" stroke="#059669" strokeWidth="2.2" />
        <polygon points="617,73 617,83 627,78" fill="#059669" />
        <text x="633" y="82" fill="#059669" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 11.5)}
        </text>

        <text x="387" y="236" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
          Primary carries DC collector current directly with near-zero DC drop
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 680 295"
      className="w-full h-auto block"
      role="img"
      aria-label="Complete two-stage direct-coupled NPN to complementary PNP BJT amplifier schematic with no coupling capacitors, passing DC and AC down to 0 Hz"
    >
      {/* Top +VCC rail */}
      <line x1="110" y1="24" x2="520" y2="24" stroke="#b91c1c" strokeWidth="2.2" />
      <text x="528" y="28" fill="#b91c1c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        +{renderSvgNotation('VCC', 11)} (+12 V)
      </text>

      {/* Bottom GND rail & ground symbol */}
      <line x1="34" y1="266" x2="616" y2="266" stroke="#334155" strokeWidth="2" />
      <line x1="336" y1="266" x2="336" y2="276" stroke="#334155" strokeWidth="1.8" />
      <line x1="324" y1="276" x2="348" y2="276" stroke="#334155" strokeWidth="1.8" />
      <line x1="329" y1="281" x2="343" y2="281" stroke="#334155" strokeWidth="1.6" />
      <line x1="333" y1="286" x2="339" y2="286" stroke="#334155" strokeWidth="1.4" />
      <text x="624" y="270" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        GND
      </text>

      {/* Stage 1 NPN box */}
      <rect x="94" y="34" width="150" height="222" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.1" />
      <text x="169" y="48" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        STAGE 1 · NPN ({renderSvgNotation('Q1', 9.5)})
      </text>

      {/* Stage 2 PNP complementary level-shift box */}
      <rect x="404" y="34" width="146" height="222" rx="10" fill="#ecfdf5" stroke="#a7f3d0" strokeWidth="1.1" />
      <text x="477" y="48" textAnchor="middle" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        STAGE 2 · PNP ({renderSvgNotation('Q2', 9.5)})
      </text>

      {/* Direct DC+AC Input through series resistor RS (prevents shorting R1/R2 bias) */}
      <line x1="20" y1="152" x2="50" y2="152" stroke="#059669" strokeWidth="2.2" />
      <rect x="50" y="144" width="32" height="16" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
      <line x1="82" y1="152" x2="116" y2="152" stroke="#334155" strokeWidth="1.8" />
      <text x="66" y="138" textAnchor="middle" fill="#334155" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RS', 9.5)}
      </text>
      <text x="20" y="130" fill="#059669" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vi', 10)}
      </text>
      <text x="16" y="172" fill="#047857" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        DC+AC
      </text>

      {/* Stage 1 Bias Divider R1, R2 */}
      <circle cx="116" cy="24" r="3" fill="#b91c1c" />
      <line x1="116" y1="24" x2="116" y2="58" stroke="#334155" strokeWidth="1.6" />
      <rect x="108" y="58" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
      <text x="103" y="81" textAnchor="end" fill="#334155" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('R1', 9.5)}
      </text>
      <line x1="116" y1="96" x2="116" y2="152" stroke="#334155" strokeWidth="1.6" />
      <circle cx="116" cy="152" r="3.2" fill="#0f172a" />
      <line x1="116" y1="152" x2="116" y2="188" stroke="#334155" strokeWidth="1.6" />
      <rect x="108" y="188" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
      <text x="103" y="211" textAnchor="end" fill="#334155" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('R2', 9.5)}
      </text>
      <line x1="116" y1="226" x2="116" y2="266" stroke="#334155" strokeWidth="1.6" />

      {/* Q1 Collector Resistor RC1 */}
      <circle cx="194" cy="24" r="3" fill="#b91c1c" />
      <line x1="194" y1="24" x2="194" y2="58" stroke="#334155" strokeWidth="1.8" />
      <rect x="186" y="58" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
      <text x="208" y="81" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RC1', 10)}
      </text>
      <line x1="194" y1="96" x2="194" y2="134" stroke="#334155" strokeWidth="1.8" />

      {/* Q1 NPN BJT */}
      <line x1="116" y1="152" x2="166" y2="152" stroke="#334155" strokeWidth="1.8" />
      <circle cx="176" cy="152" r="22" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
      <line x1="166" y1="139" x2="166" y2="165" stroke="#0f172a" strokeWidth="2.8" />
      <line x1="166" y1="145" x2="194" y2="134" stroke="#334155" strokeWidth="1.8" />
      <line x1="166" y1="159" x2="194" y2="170" stroke="#334155" strokeWidth="1.8" />
      <polygon points="191,169 181.7,169 184.3,162.4" fill="#0f172a" />
      <text x="152" y="133" textAnchor="end" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Q1', 10)}
      </text>

      {/* Q1 Emitter Resistor RE1 (Unbypassed for true flat DC response) */}
      <line x1="194" y1="170" x2="194" y2="194" stroke="#334155" strokeWidth="1.8" />
      <rect x="186" y="194" width="16" height="38" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
      <text x="208" y="217" fill="#475569" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RE1', 9.5)}
      </text>
      <line x1="194" y1="232" x2="194" y2="266" stroke="#334155" strokeWidth="1.8" />

      {/* Direct Wire Highlight Box */}
      <rect x="256" y="76" width="136" height="74" rx="9" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.8" strokeDasharray="5 3" />
      <text x="324" y="94" textAnchor="middle" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        DIRECT WIRE (NO CAP)
      </text>
      <circle cx="194" cy="118" r="3.5" fill="#059669" />
      <line x1="194" y1="118" x2="452" y2="118" stroke="#059669" strokeWidth="2.8" />
      <text x="324" y="138" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        DC + AC Coupled
      </text>

      {/* Direct coupling key notes */}
      <text x="324" y="172" textAnchor="middle" fill="#065f46" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Passes 0 Hz ({renderSvgNotation('fL = 0 Hz', 9)})
      </text>
      <text x="324" y="188" textAnchor="middle" fill="#334155" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('VC1 = VB2 ≈ +9 V', 9)}
      </text>
      <text x="324" y="204" textAnchor="middle" fill="#b45309" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        Watch Thermal Drift ({renderSvgNotation('ΔVBE', 9)})
      </text>

      {/* Q2 PNP Emitter Resistor RE2 connected cleanly from +VCC to Emitter at (480, 100) */}
      <circle cx="480" cy="24" r="3" fill="#b91c1c" />
      <line x1="480" y1="24" x2="480" y2="56" stroke="#334155" strokeWidth="1.8" />
      <rect x="472" y="56" width="16" height="30" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.6" />
      <text x="494" y="75" fill="#475569" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RE2', 9.5)}
      </text>
      <line x1="480" y1="86" x2="480" y2="100" stroke="#334155" strokeWidth="1.8" />

      {/* Q2 Complementary PNP BJT (Emitter on top -> Collector on bottom shifts DC back down!) */}
      <circle cx="462" cy="118" r="22" fill="#ffffff" stroke="#047857" strokeWidth="1.8" />
      <line x1="452" y1="105" x2="452" y2="131" stroke="#0f172a" strokeWidth="2.8" />
      {/* Upper Emitter lead with PNP arrow pointing IN toward Base */}
      <line x1="452" y1="111" x2="480" y2="100" stroke="#334155" strokeWidth="1.8" />
      <polygon points="457,109 463.7,102.5 466.3,109.1" fill="#0f172a" />
      {/* Lower Collector lead */}
      <line x1="452" y1="125" x2="480" y2="136" stroke="#334155" strokeWidth="1.8" />
      <text x="436" y="100" textAnchor="end" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Q2', 10)}
      </text>

      {/* Q2 Collector Resistor RC2 to GND */}
      <line x1="480" y1="136" x2="480" y2="180" stroke="#334155" strokeWidth="1.8" />
      <rect x="472" y="180" width="16" height="42" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
      <text x="494" y="205" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RC2', 10)}
      </text>
      <line x1="480" y1="222" x2="480" y2="266" stroke="#334155" strokeWidth="1.8" />

      {/* Direct Output vo (shifted safely back down near ~4.5 V DC) */}
      <circle cx="480" cy="158" r="3.5" fill="#059669" />
      <line x1="480" y1="158" x2="602" y2="158" stroke="#059669" strokeWidth="2.4" />
      <polygon points="597,153 597,163 607,158" fill="#059669" />
      <text x="613" y="162" fill="#059669" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vo', 11.5)}
      </text>
      <text x="580" y="177" textAnchor="middle" fill="#047857" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        DC ≈ +4.5 V
      </text>
    </svg>
  );
};

export const Topic4CouplingSchemes: React.FC<Topic4CouplingSchemesProps> = ({
  onAskTutor,
}) => {
  const [activeScheme, setActiveScheme] = useState<CouplingSchemeId>('rc');
  const [overlayAll, setOverlayAll] = useState<boolean>(true);

  // Interactive engineering controls (scheme-specific)
  const [ccUf, setCcUf] = useState<number>(4.7); // RC coupling capacitor in µF
  const [turnsRatio, setTurnsRatio] = useState<number>(10); // Transformer N1/N2
  const [loadOhm, setLoadOhm] = useState<number>(8); // Speaker / load RL in Ω
  const [tempRiseC, setTempRiseC] = useState<number>(25); // Direct coupling ΔT in °C
  const [diffPairStab, setDiffPairStab] = useState<boolean>(false); // Differential pair stabilization

  // Concept Check state
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const schemeSpec =
    COUPLING_SCHEMES.find((s) => s.id === activeScheme) ?? COUPLING_SCHEMES[0];

  // Computed lab physics
  const rcPhysics = useMemo(() => {
    const rTotalOhm = 4700 + 2200; // RC1 (4.7 kΩ) + Ri2 (2.2 kΩ) = 6.9 kΩ
    const fLHz = 1 / (2 * Math.PI * rTotalOhm * (ccUf * 1e-6));
    const fHHz = 250_000; // 250 kHz
    return { rTotalOhm, fLHz, fHHz };
  }, [ccUf]);

  const xfmrPhysics = useMemo(() => {
    const roStage1Ohm = 800; // Transistor output resistance Ro1 = 800 Ω
    const reflectedLoadOhm = turnsRatio * turnsRatio * loadOhm; // R'L = a^2 * RL
    // Power transfer efficiency relative to max available power: 4·Ro·R'L / (Ro + R'L)^2
    const matchRatio =
      (4 * roStage1Ohm * reflectedLoadOhm) /
      Math.pow(roStage1Ohm + reflectedLoadOhm, 2);
    const matchPct = matchRatio * 100;
    const directPct =
      ((4 * roStage1Ohm * loadOhm) / Math.pow(roStage1Ohm + loadOhm, 2)) * 100;
    const optimalTurns = Math.sqrt(roStage1Ohm / loadOhm);
    return {
      roStage1Ohm,
      reflectedLoadOhm,
      matchPct,
      directPct,
      optimalTurns,
    };
  }, [turnsRatio, loadOhm]);

  const directPhysics = useMemo(() => {
    const dVbeMv = -2.0 * tempRiseC; // -2 mV/°C
    const cascadeGain = 100; // |Av1 * Av2| = 10 * 10 = 100
    // Differential pair cancels common-mode thermal drift by ~95% (matched Q1/Q2)
    const effectiveFactor = diffPairStab ? 0.05 : 1.0;
    const outputDriftV = (Math.abs(dVbeMv) * cascadeGain * effectiveFactor) / 1000;
    const railRisk = outputDriftV >= 3.5;
    return { dVbeMv, cascadeGain, outputDriftV, railRisk };
  }, [tempRiseC, diffPairStab]);

  // Compute Bode magnitude curves (log10(f) from 0.1 Hz [-1] to 10 MHz [7])
  const bodePaths = useMemo(() => {
    const x0 = 54;
    const w = 524;
    const yTop = 36; // 40 dB
    const yBot = 176; // 0 dB
    const midDb = 36;
    const steps = 160;

    const dbToY = (db: number) => {
      const clamped = Math.max(0, Math.min(42, db));
      return yBot - (clamped / 42) * (yBot - yTop);
    };

    const buildPath = (gainFn: (f: number) => number) => {
      const pts: string[] = [];
      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const logF = -1 + frac * 8; // 0.1 Hz .. 10 MHz
        const f = Math.pow(10, logF);
        const x = x0 + frac * w;
        const y = dbToY(gainFn(f));
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return pts.join(' ');
    };

    const rcGain = (f: number) => {
      const low = 1 / Math.sqrt(1 + Math.pow(rcPhysics.fLHz / f, 2));
      const high = 1 / Math.sqrt(1 + Math.pow(f / rcPhysics.fHHz, 2));
      return midDb + 20 * Math.log10(Math.max(low * high, 1e-4));
    };

    const xfmrGain = (f: number) => {
      // Narrower band (low-f inductive shunting ~ 120 Hz, high-f leakage/core resonance ~ 28 kHz)
      const fLow = 120;
      const fHigh = 28_000;
      const low = 1 / Math.sqrt(1 + Math.pow(fLow / f, 2));
      const high = 1 / Math.sqrt(1 + Math.pow(f / fHigh, 2));
      // Slight resonance bump near fHigh typical of audio/RF transformers
      const bump = 2.2 * Math.exp(-Math.pow((Math.log10(f) - Math.log10(15_000)) / 0.25, 2));
      return midDb + bump + 20 * Math.log10(Math.max(low * high, 1e-4));
    };

    const directGain = (f: number) => {
      // Flat all the way to 0 Hz; high-f roll-off at 300 kHz
      const high = 1 / Math.sqrt(1 + Math.pow(f / 300_000, 2));
      return midDb + 20 * Math.log10(Math.max(high, 1e-4));
    };

    const fLMarkerX =
      x0 + ((Math.log10(Math.max(0.1, rcPhysics.fLHz)) - -1) / 8) * w;

    return {
      rc: buildPath(rcGain),
      transformer: buildPath(xfmrGain),
      direct: buildPath(directGain),
      fLMarkerX: Math.max(x0 + 4, Math.min(x0 + w - 4, fLMarkerX)),
      minus3DbY: dbToY(midDb - 3),
    };
  }, [rcPhysics]);

  const answeredCount = Object.keys(answers).length;
  const correctCount = TOPIC4_QUESTIONS.filter(
    (q) => answers[q.id] === q.correctId
  ).length;

  return (
    <div className="space-y-8">
      {/* ==================== PAGE HERO HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            1.4 Coupling Schemes
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            How multistage amplifiers transfer AC signals from one stage to the next while managing DC operating points—comparing RC (Capacitive), Transformer (Inductive), and Direct (DC) coupling.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Compare RC coupling, Transformer coupling, and Direct coupling in multistage amplifiers—covering DC isolation, frequency response, impedance matching, and IC fabricability.'
            )
          }
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors whitespace-nowrap shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          Ask AI Tutor about Topic 1.4
        </button>
      </div>

      {/* ==================== 4-STEP LECTURE FLOW STRIP ==================== */}
      <nav
        aria-label="Topic 1.4 classroom flow"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
      >
        {[
          { id: 't14-step1', step: 'STEP 1', title: 'Why Coupling & 3 Schemes' },
          { id: 't14-step2', step: 'STEP 2', title: 'Circuit & Frequency Lab' },
          { id: 't14-step3', step: 'STEP 3', title: 'Matching & Full Matrix' },
          { id: 't14-step4', step: 'STEP 4', title: 'Classroom Concept Check' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              document
                .getElementById(item.id)
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="text-left rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors"
          >
            <div className="text-[11px] font-mono font-bold text-indigo-600">
              {item.step}
            </div>
            <div className="text-xs sm:text-sm font-semibold text-slate-900 mt-0.5 truncate">
              {item.title}
            </div>
          </button>
        ))}
      </nav>

      {/* ====================================================================
       * STEP 01: WHY COUPLING IS NEEDED + THE 3 CLASSIC COUPLING SCHEMES
       * ==================================================================*/}
      <section id="t14-step1" className="space-y-5 scroll-mt-20">
        {/* Why Coupling Is Needed Card */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 sm:px-6 py-4 bg-slate-50/80 border-b border-slate-200">
            <p className="text-xs font-mono font-semibold text-indigo-600 mb-0.5">
              STEP 01 · THE INTER-STAGE COUPLING PROBLEM
            </p>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Why Can’t We Simply Short Two Transistor Stages Together?
            </h3>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-6 space-y-3">
                <div className="rounded-lg bg-rose-50/60 border border-rose-200/80 p-3.5 space-y-1.5">
                  <div className="text-xs font-mono font-bold text-rose-900 uppercase">
                    1. DC Bias Conflict (Why Direct Connection Fails)
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                    <li>Stage 1 collector sits at a <strong>high DC voltage</strong> (e.g., <MathFormula formula="+6 V" />).</li>
                    <li>Stage 2 base needs a <strong>low DC voltage</strong> (e.g., <MathFormula formula="+1.7 V" />).</li>
                    <li>Connecting them directly upsets Stage 2&apos;s bias and pushes it into <strong>saturation</strong>.</li>
                  </ul>
                </div>

                <div className="rounded-lg bg-emerald-50/60 border border-emerald-200/80 p-3.5 space-y-1.5">
                  <div className="text-xs font-mono font-bold text-emerald-900 uppercase">
                    2. Two Jobs of a Coupling Network
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
                    <li><strong>Pass the AC signal</strong> cleanly from Stage 1 to Stage 2.</li>
                    <li><strong>Isolate or manage DC bias</strong> so each transistor keeps its own Q-point.</li>
                  </ul>
                </div>
              </div>

              {/* High-Contrast Projector-Ready Visual: Direct Wire vs Coupling Network */}
              <div className="lg:col-span-6 rounded-xl bg-white border-2 border-slate-200 p-3 sm:p-4 shadow-xs">
                <svg
                  viewBox="0 0 520 256"
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Comparison showing a naive wire causing DC bias conflict versus a coupling network isolating DC while passing AC"
                >
                  {/* Top Card: Problem (Without Coupling) */}
                  <rect x="6" y="6" width="508" height="116" rx="12" fill="#fff1f2" stroke="#f43f5e" strokeWidth="2.2" />
                  <rect x="6" y="6" width="508" height="34" rx="12" fill="#ffe4e6" stroke="#f43f5e" strokeWidth="1.6" />
                  <text x="260" y="28" textAnchor="middle" fill="#9f1239" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    1. WITHOUT COUPLING (DIRECT WIRE — BIAS CLASH)
                  </text>

                  <rect x="20" y="54" width="142" height="54" rx="8" fill="#ffffff" stroke="#fb7185" strokeWidth="2" />
                  <text x="91" y="76" textAnchor="middle" fill="#881337" fontSize="13.5" fontWeight="800" fontFamily="Inter, sans-serif">
                    Stage 1 Out
                  </text>
                  <text x="91" y="96" textAnchor="middle" fill="#be123c" fontSize="13" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    +6.0 V DC
                  </text>

                  <line x1="162" y1="81" x2="288" y2="81" stroke="#e11d48" strokeWidth="3.5" />
                  <polygon points="284,74 284,88 298,81" fill="#e11d48" />
                  <text x="228" y="70" textAnchor="middle" fill="#be123c" fontSize="12.5" fontWeight="800" fontFamily="Inter, sans-serif">
                    Floods DC!
                  </text>
                  <text x="228" y="101" textAnchor="middle" fill="#9f1239" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    No DC Blocking
                  </text>

                  <rect x="300" y="54" width="200" height="54" rx="8" fill="#ffffff" stroke="#fb7185" strokeWidth="2" />
                  <text x="400" y="76" textAnchor="middle" fill="#881337" fontSize="13" fontWeight="800" fontFamily="Inter, sans-serif">
                    Stage 2 Base (+1.7 V)
                  </text>
                  <text x="400" y="96" textAnchor="middle" fill="#dc2626" fontSize="13.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    → SATURATED!
                  </text>

                  {/* Bottom Card: Solution (With Coupling Network) */}
                  <rect x="6" y="134" width="508" height="116" rx="12" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.2" />
                  <rect x="6" y="134" width="508" height="34" rx="12" fill="#d1fae5" stroke="#10b981" strokeWidth="1.6" />
                  <text x="260" y="156" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
                    2. WITH COUPLING NETWORK (AC PASSES, DC ISOLATED)
                  </text>

                  <rect x="20" y="182" width="114" height="54" rx="8" fill="#ffffff" stroke="#34d399" strokeWidth="2" />
                  <text x="77" y="204" textAnchor="middle" fill="#065f46" fontSize="13.5" fontWeight="800" fontFamily="Inter, sans-serif">
                    Stage 1
                  </text>
                  <text x="77" y="224" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    Q1 · +6.0 V
                  </text>

                  <line x1="134" y1="209" x2="158" y2="209" stroke="#059669" strokeWidth="3.2" />
                  <polygon points="154,203 154,215 166,209" fill="#059669" />

                  <rect x="168" y="178" width="184" height="62" rx="10" fill="#d1fae5" stroke="#059669" strokeWidth="2.4" />
                  <text x="260" y="199" textAnchor="middle" fill="#064e3b" fontSize="13.5" fontWeight="800" fontFamily="Inter, sans-serif">
                    Coupling Network
                  </text>
                  <text x="260" y="216" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    RC / Transformer / Direct
                  </text>
                  <text x="260" y="232" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">
                    Passes AC · Isolates DC
                  </text>

                  <line x1="352" y1="209" x2="376" y2="209" stroke="#059669" strokeWidth="3.2" />
                  <polygon points="372,203 372,215 384,209" fill="#059669" />

                  <rect x="386" y="182" width="114" height="54" rx="8" fill="#ffffff" stroke="#34d399" strokeWidth="2" />
                  <text x="443" y="204" textAnchor="middle" fill="#065f46" fontSize="13.5" fontWeight="800" fontFamily="Inter, sans-serif">
                    Stage 2
                  </text>
                  <text x="443" y="224" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                    Q2 · Active
                  </text>
                </svg>
              </div>
            </div>

            {/* 3 Classic Coupling Scheme Overview Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2 border-t border-slate-200/80">
              {COUPLING_SCHEMES.map((s) => {
                const isActive = activeScheme === s.id;
                const borderStyle =
                  s.accent === 'indigo'
                    ? isActive
                      ? 'border-indigo-500 ring-1 ring-indigo-500/25 bg-indigo-50/40'
                      : 'border-slate-200 hover:border-indigo-300 bg-white'
                    : s.accent === 'amber'
                    ? isActive
                      ? 'border-amber-500 ring-1 ring-amber-500/25 bg-amber-50/40'
                      : 'border-slate-200 hover:border-amber-300 bg-white'
                    : isActive
                    ? 'border-emerald-500 ring-1 ring-emerald-500/25 bg-emerald-50/40'
                    : 'border-slate-200 hover:border-emerald-300 bg-white';

                const tagColor =
                  s.accent === 'indigo'
                    ? 'text-indigo-700'
                    : s.accent === 'amber'
                    ? 'text-amber-700'
                    : 'text-emerald-700';

                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveScheme(s.id)}
                    className={`text-left rounded-xl border p-4 space-y-2.5 transition-all flex flex-col justify-between ${borderStyle}`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-mono font-bold ${tagColor}`}>
                          {s.shortName.toUpperCase()}
                        </span>
                        {isActive && (
                          <span className="text-[10px] font-mono font-bold text-slate-700">
                            ACTIVE IN LAB ↓
                          </span>
                        )}
                      </div>
                      <h4 className="text-base font-bold text-slate-900">{s.fullName}</h4>
                      <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {s.simpleBullets.map((bullet, idx) => (
                          <li key={idx}>
                            <RichMathText text={bullet} inline />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 02: INTERACTIVE CIRCUIT SCHEMATIC & FREQUENCY RESPONSE LAB
       * ==================================================================*/}
      <section id="t14-step2" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <p className="text-xs font-mono font-semibold text-indigo-600 mb-1">
            STEP 02 · INTERACTIVE CIRCUIT &amp; FREQUENCY RESPONSE LAB
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            Inspect Each Coupling Topology &amp; Compare Bode Curves Live
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Use the scheme selector and live slider right below the diagrams to observe how each coupling topology and component value shifts the frequency response immediately.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {/* Top Row: Compact 2-Stage Schematic + Live Frequency Response Bode Plot */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
            {/* Left: 2-Stage Circuit Schematic */}
            <div className="xl:col-span-6 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                  {activeScheme === 'transformer'
                    ? 'CIRCUIT SCHEMATIC · TRANSFORMER (INDUCTIVE) COUPLING'
                    : `2-STAGE SCHEMATIC · ${schemeSpec.fullName.toUpperCase()}`}
                </span>
              </div>

              <CouplingSchematicSvg scheme={activeScheme} />
            </div>

            {/* Right: Live Frequency Response Bode Plot */}
            <div className="xl:col-span-6 rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-indigo-600" />
                  FREQUENCY RESPONSE COMPARISON (GAIN IN dB)
                </span>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={overlayAll}
                    onChange={(e) => setOverlayAll(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  Overlay All 3 Curves
                </label>
              </div>

              <svg
                viewBox="0 0 600 212"
                className="w-full h-auto block"
                role="img"
                aria-label="Frequency response Bode plot comparing RC coupling, Transformer coupling, and Direct coupling from 0.1 Hz to 10 MHz"
              >
                {/* Horizontal dB gridlines */}
                {[0, 12, 24, 36].map((db) => {
                  const y = 176 - (db / 42) * (176 - 36);
                  return (
                    <g key={db}>
                      <line x1="54" y1={y} x2="578" y2={y} stroke="#e2e8f0" strokeWidth="1" />
                      <text x="46" y={y + 3.5} textAnchor="end" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                        {db} dB
                      </text>
                    </g>
                  );
                })}

                {/* -3 dB reference line */}
                <line
                  x1="54"
                  y1={bodePaths.minus3DbY}
                  x2="578"
                  y2={bodePaths.minus3DbY}
                  stroke="#94a3b8"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />
                <text x="574" y={bodePaths.minus3DbY - 4} textAnchor="end" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                  −3 dB Cutoff Line
                </text>

                {/* Vertical log-frequency ticks */}
                {[
                  { log: -1, label: 'DC/0.1' },
                  { log: 1, label: '10 Hz' },
                  { log: 2, label: '100 Hz' },
                  { log: 3, label: '1 kHz' },
                  { log: 4, label: '10 kHz' },
                  { log: 5, label: '100 kHz' },
                  { log: 6, label: '1 MHz' },
                  { log: 7, label: '10 MHz' },
                ].map((tick) => {
                  const x = 54 + ((tick.log - -1) / 8) * 524;
                  return (
                    <g key={tick.label}>
                      <line x1={x} y1="30" x2={x} y2="176" stroke="#f1f5f9" strokeWidth="1" />
                      <text x={x} y="193" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                        {tick.label}
                      </text>
                    </g>
                  );
                })}

                {/* Axes */}
                <line x1="54" y1="176" x2="578" y2="176" stroke="#334155" strokeWidth="1.8" />
                <line x1="54" y1="26" x2="54" y2="176" stroke="#334155" strokeWidth="1.8" />

                {/* Direct Coupling curve (Emerald) */}
                {(overlayAll || activeScheme === 'direct') && (
                  <path
                    d={bodePaths.direct}
                    fill="none"
                    stroke="#059669"
                    strokeWidth={activeScheme === 'direct' ? 3.2 : 1.7}
                    strokeOpacity={activeScheme === 'direct' ? 1 : 0.45}
                    strokeDasharray={activeScheme === 'direct' ? undefined : '6 3'}
                  />
                )}

                {/* Transformer Coupling curve (Amber) */}
                {(overlayAll || activeScheme === 'transformer') && (
                  <path
                    d={bodePaths.transformer}
                    fill="none"
                    stroke="#d97706"
                    strokeWidth={activeScheme === 'transformer' ? 3.2 : 1.7}
                    strokeOpacity={activeScheme === 'transformer' ? 1 : 0.45}
                    strokeDasharray={activeScheme === 'transformer' ? undefined : '4 3'}
                  />
                )}

                {/* RC Coupling curve (Indigo) */}
                {(overlayAll || activeScheme === 'rc') && (
                  <path
                    d={bodePaths.rc}
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth={activeScheme === 'rc' ? 3.2 : 1.7}
                    strokeOpacity={activeScheme === 'rc' ? 1 : 0.45}
                  />
                )}

                {/* Live RC fL marker */}
                {activeScheme === 'rc' && (
                  <g>
                    <line
                      x1={bodePaths.fLMarkerX}
                      y1={bodePaths.minus3DbY}
                      x2={bodePaths.fLMarkerX}
                      y2="176"
                      stroke="#4f46e5"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <circle cx={bodePaths.fLMarkerX} cy={bodePaths.minus3DbY} r="4.5" fill="#4f46e5" />
                    <text
                      x={bodePaths.fLMarkerX + 7}
                      y={bodePaths.minus3DbY + 14}
                      fill="#312e81"
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {renderSvgNotation('fL', 10)} = {rcPhysics.fLHz.toFixed(1)} Hz
                    </text>
                  </g>
                )}

                <text x="578" y="207" textAnchor="end" fill="#475569" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                  Frequency f (Logarithmic Scale) →
                </text>
              </svg>

              {/* Curve Legend */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 border-t border-slate-200/80 text-[11px] font-medium text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-indigo-600 inline-block" />
                  RC Coupling (Wide flat midband; blocks DC)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-amber-600 inline-block" />
                  Transformer (Narrower band + core peak)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-emerald-600 inline-block" />
                  Direct (Flat down to 0 Hz DC!)
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Scheme Selector + Live Engineering Parameter Bench — Directly Below Schematic & Bode Plot */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/35 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-indigo-200/60">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900">
                <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                {activeScheme === 'rc'
                  ? 'RC Coupling Bench: Tune CC to Shift Bass Cutoff'
                  : activeScheme === 'transformer'
                  ? 'Transformer Bench: Match Turns Ratio for Max Power'
                  : 'Direct Coupling Bench: Thermal DC Drift & Diff-Pair Cancellation'}
              </div>

              <div
                className="inline-flex items-center p-0.5 bg-white border border-indigo-200 rounded-lg"
                role="tablist"
                aria-label="Coupling scheme lab selector"
              >
                {COUPLING_SCHEMES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={activeScheme === s.id}
                    onClick={() => setActiveScheme(s.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      activeScheme === s.id
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {s.shortName}
                  </button>
                ))}
              </div>
            </div>

            {activeScheme === 'rc' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-6 space-y-2">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <label htmlFor="rc-cc-slider">
                      Coupling Capacitor <MathFormula formula="CC" /> (with <MathFormula formula="RC1 + Ri2 = 6.9 kΩ" />)
                    </label>
                    <span className="font-mono font-bold text-indigo-700 tabular-nums">
                      {ccUf.toFixed(1)} µF
                    </span>
                  </div>
                  <input
                    id="rc-cc-slider"
                    type="range"
                    min={0.2}
                    max={47}
                    step={0.2}
                    value={ccUf}
                    onChange={(e) => setCcUf(parseFloat(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Slide <MathFormula formula="CC" /> larger to push <MathFormula formula="fL" /> left on the Bode plot above—notice how midband gain stays completely unchanged!
                  </p>
                </div>

                <div className="lg:col-span-6 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-white border border-slate-200 p-3">
                    <div className="text-[10px] font-mono font-semibold text-slate-500 uppercase">
                      Lower Cutoff <MathFormula formula="fL" className="normal-case text-slate-600" />
                    </div>
                    <div className="mt-1 text-xl font-bold font-mono text-indigo-700 tabular-nums">
                      {rcPhysics.fLHz < 1
                        ? `${rcPhysics.fLHz.toFixed(2)} Hz`
                        : `${rcPhysics.fLHz.toFixed(1)} Hz`}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {rcPhysics.fLHz <= 20
                        ? 'Full Hi-Fi Audio Bass (≤ 20 Hz)'
                        : rcPhysics.fLHz <= 100
                        ? 'Good Voice / General Audio'
                        : 'Bass Attenuated (High fL)'}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white border border-slate-200 p-3">
                    <div className="text-[10px] font-mono font-semibold text-slate-500 uppercase">
                      Reactance at 1 kHz (<MathFormula formula="XC" className="normal-case text-slate-600" />)
                    </div>
                    <div className="mt-1 text-xl font-bold font-mono text-emerald-700 tabular-nums">
                      {(1 / (2 * Math.PI * 1000 * ccUf * 1e-6)).toFixed(1)} Ω
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Negligible vs. 6.9 kΩ (AC short)
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeScheme === 'transformer' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-6 space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                      <label htmlFor="xfmr-turns-slider">
                        Turns Ratio <MathFormula formula="a = N1 / N2" />
                      </label>
                      <span className="font-mono font-bold text-amber-700 tabular-nums">
                        {turnsRatio} : 1
                      </span>
                    </div>
                    <input
                      id="xfmr-turns-slider"
                      type="range"
                      min={1}
                      max={20}
                      step={1}
                      value={turnsRatio}
                      onChange={(e) => setTurnsRatio(parseInt(e.target.value, 10))}
                      className="w-full accent-amber-600"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                      <label htmlFor="xfmr-rl-slider">
                        Speaker / Secondary Load <MathFormula formula="RL" /> (Stage 1 <MathFormula formula="Ro1 = 800 Ω" />)
                      </label>
                      <span className="font-mono font-bold text-slate-800 tabular-nums">
                        {loadOhm} Ω
                      </span>
                    </div>
                    <input
                      id="xfmr-rl-slider"
                      type="range"
                      min={4}
                      max={32}
                      step={4}
                      value={loadOhm}
                      onChange={(e) => setLoadOhm(parseInt(e.target.value, 10))}
                      className="w-full accent-slate-600"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-white border border-slate-200 p-3">
                    <div className="text-[10px] font-mono font-semibold text-slate-500 uppercase">
                      Reflected Load <MathFormula formula="R'L = a² · RL" className="normal-case text-slate-600" />
                    </div>
                    <div className="mt-1 text-xl font-bold font-mono text-amber-700 tabular-nums">
                      {xfmrPhysics.reflectedLoadOhm >= 1000
                        ? `${(xfmrPhysics.reflectedLoadOhm / 1000).toFixed(2)} kΩ`
                        : `${xfmrPhysics.reflectedLoadOhm} Ω`}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Optimal match: <MathFormula formula="a" /> ≈ {xfmrPhysics.optimalTurns.toFixed(1)} : 1
                    </div>
                  </div>
                  <div className="rounded-lg bg-white border border-slate-200 p-3">
                    <div className="text-[10px] font-mono font-semibold text-slate-500 uppercase">
                      Power Transfer vs. Direct
                    </div>
                    <div className="mt-1 text-xl font-bold font-mono text-emerald-700 tabular-nums">
                      {xfmrPhysics.matchPct.toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Without transformer: only {xfmrPhysics.directPct.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeScheme === 'direct' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-6 space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                      <label htmlFor="dir-temp-slider">
                        Ambient Temperature Rise <MathFormula formula="ΔT" /> (<MathFormula formula="ΔVBE = −2 mV/°C" />)
                      </label>
                      <span className="font-mono font-bold text-rose-700 tabular-nums">
                        +{tempRiseC} °C
                      </span>
                    </div>
                    <input
                      id="dir-temp-slider"
                      type="range"
                      min={0}
                      max={60}
                      step={5}
                      value={tempRiseC}
                      onChange={(e) => setTempRiseC(parseInt(e.target.value, 10))}
                      className="w-full accent-emerald-600"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-900 bg-emerald-100/70 border border-emerald-200 rounded-lg px-3 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={diffPairStab}
                      onChange={(e) => setDiffPairStab(e.target.checked)}
                      className="rounded border-emerald-400 text-emerald-600 focus:ring-emerald-500"
                    />
                    Enable Matched Differential Pair Stabilization (Cancels Common-Mode Drift)
                  </label>
                </div>

                <div className="lg:col-span-6 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-white border border-slate-200 p-3">
                    <div className="text-[10px] font-mono font-semibold text-slate-500 uppercase">
                      Stage 1 Input Shift (<MathFormula formula="ΔVBE" className="normal-case text-slate-600" />)
                    </div>
                    <div className="mt-1 text-xl font-bold font-mono text-slate-900 tabular-nums">
                      {directPhysics.dVbeMv.toFixed(0)} mV
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      2-stage DC gain = {directPhysics.cascadeGain} V/V
                    </div>
                  </div>
                  <div
                    className={`rounded-lg border p-3 ${
                      directPhysics.railRisk
                        ? 'bg-rose-50 border-rose-300'
                        : 'bg-emerald-50/70 border-emerald-200'
                    }`}
                  >
                    <div className="text-[10px] font-mono font-semibold text-slate-500 uppercase inline-flex items-center gap-1">
                      <Flame className="w-3 h-3 text-rose-500" />
                      Output DC Drift (<MathFormula formula="ΔVo" className="normal-case text-slate-600" />)
                    </div>
                    <div
                      className={`mt-1 text-xl font-bold font-mono tabular-nums ${
                        directPhysics.railRisk ? 'text-rose-700' : 'text-emerald-700'
                      }`}
                    >
                      ±{directPhysics.outputDriftV.toFixed(2)} V
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {directPhysics.railRisk
                        ? 'Danger: Q2 drifts toward saturation!'
                        : diffPairStab
                        ? 'Drift canceled by matched diff pair!'
                        : 'Q2 operating point still centered'}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Simplified DC Path Behavior & AC Signal Behavior Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-slate-50/70 border border-slate-200 px-4 py-3">
              <div className="font-mono text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                DC Path Behavior ({schemeSpec.shortName.replace(/^\d+\.\s*/, '')})
              </div>
              <ul className="mt-1.5 list-disc pl-4 space-y-1 text-slate-700 leading-snug">
                {schemeSpec.dcBehavior.map((point) => (
                  <li key={point}>
                    <RichMathText text={point} inline />
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-slate-50/70 border border-slate-200 px-4 py-3">
              <div className="font-mono text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                AC Signal Behavior ({schemeSpec.shortName.replace(/^\d+\.\s*/, '')})
              </div>
              <ul className="mt-1.5 list-disc pl-4 space-y-1 text-slate-700 leading-snug">
                {schemeSpec.acBehavior.map((point) => (
                  <li key={point}>
                    <RichMathText text={point} inline />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Strengths & Limitations Split for Selected Scheme */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-emerald-50/50 border border-emerald-200 p-4 space-y-2">
              <div className="text-xs font-mono font-bold text-emerald-800 inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                ADVANTAGES OF {schemeSpec.fullName.toUpperCase()}
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed pl-4 list-disc">
                {schemeSpec.strengths.map((pt, i) => (
                  <li key={i}>
                    <RichMathText text={pt} inline />
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-rose-50/45 border border-rose-200 p-4 space-y-2">
              <div className="text-xs font-mono font-bold text-rose-800 inline-flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                LIMITATIONS &amp; TRADE-OFFS
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed pl-4 list-disc">
                {schemeSpec.limitations.map((pt, i) => (
                  <li key={i}>
                    <RichMathText text={pt} inline />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 03: IMPEDANCE MATCHING WORKED EXAMPLE & FULL COMPARISON MATRIX
       * ==================================================================*/}
      <section id="t14-step3" className="bg-white rounded-xl border border-slate-200 overflow-hidden scroll-mt-20">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-200 bg-slate-50/70">
          <p className="text-xs font-mono font-semibold text-indigo-600 mb-1">
            STEP 03 · DESIGN SELECTION &amp; ENGINEERING COMPARISON MATRIX
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            Side-by-Side Comparison of RC, Transformer &amp; Direct Coupling
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Use this classroom summary matrix to select the right coupling network based on lowest signal frequency, load impedance, thermal budget, and whether the circuit is discrete or an integrated circuit.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Quick Selection Decision Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/45 p-4 space-y-1.5">
              <div className="text-[11px] font-mono font-bold text-indigo-700 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                PICK RC COUPLING WHEN…
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                You are building a <strong>discrete AC audio or general voltage amplifier</strong> and need wide flat midband response at the lowest cost and size.
              </p>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/45 p-4 space-y-1.5">
              <div className="text-[11px] font-mono font-bold text-amber-800 inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                PICK TRANSFORMER COUPLING WHEN…
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                You must transfer <strong>maximum AC power into a low-resistance load</strong> (via <MathFormula formula="R'L = a² · RL" />) or require galvanic safety isolation.
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/45 p-4 space-y-1.5">
              <div className="text-[11px] font-mono font-bold text-emerald-800 inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                PICK DIRECT COUPLING WHEN…
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                You must amplify <strong>DC (0 Hz) or slow sensor signals</strong>, or you are fabricating an <strong>Op-Amp / analog IC</strong> on silicon where large capacitors cannot fit.
              </p>
            </div>
          </div>

          {/* Complete Comparison Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th className="px-4 py-3 w-48">Comparison Criterion</th>
                  <th className="px-4 py-3 text-indigo-800">RC Coupling</th>
                  <th className="px-4 py-3 text-amber-800">Transformer Coupling</th>
                  <th className="px-4 py-3 text-emerald-800">Direct Coupling</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.criterion} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <RichMathText text={row.criterion} inline />
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <RichMathText text={row.rc} inline />
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <RichMathText text={row.transformer} inline />
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <RichMathText text={row.direct} inline />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Worked Transformer Impedance Reflection Callout */}
          <div className="rounded-xl bg-slate-900 text-slate-100 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-mono font-bold text-amber-400">
                QUICK EXAM NUMERICAL · IMPEDANCE REFLECTION
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                A transistor with output resistance <MathFormula formula="Ro = 800 Ω" className="text-white" /> drives an{' '}
                <MathFormula formula="RL = 8 Ω" className="text-white" /> speaker through a{' '}
                <MathFormula formula="10 : 1" className="text-white" /> step-down transformer. The primary sees{' '}
                <MathFormula formula="R'L = 10² × 8 Ω = 800 Ω" className="text-amber-300" />—achieving an exact{' '}
                <strong>100% impedance match</strong>!
              </p>
            </div>
            <div className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-slate-800 border border-slate-700 px-3.5 py-2 text-xs font-mono text-amber-300">
              <ArrowRight className="w-3.5 h-3.5" />
              <MathFormula formula="a = √(Ro / RL)" className="text-amber-300" />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
       * STEP 04: TOPIC 1.4 CLASSROOM CONCEPT CHECK
       * ==================================================================*/}
      <section id="t14-step4" className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono font-semibold text-indigo-600 mb-0.5">
              STEP 04 · CLASSROOM WRAP-UP &amp; CONCEPT CHECK
            </p>
            <h3 className="text-lg font-bold text-slate-900">
              Topic 1.4 Mastery Check ({correctCount} / {TOPIC4_QUESTIONS.length} Correct)
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Poll the class on each question before selecting an option to reveal the step-by-step verification.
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
          {TOPIC4_QUESTIONS.map((q, idx) => {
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
                      btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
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
