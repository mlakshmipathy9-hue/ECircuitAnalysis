import React from 'react';
import { renderSvgNotation } from './MathFormula';

function buildSinePath(
  cx: number,
  cy: number,
  width: number,
  amp: number,
  invert = false,
  steps = 40
): string {
  const x0 = cx - width / 2;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + t * width;
    const sign = invert ? 1 : -1;
    const y = cy + sign * amp * Math.sin(2 * Math.PI * t);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

interface WaveformBadgeProps {
  cx: number;
  cy: number;
  width?: number;
  amp?: number;
  invert?: boolean;
  flat?: boolean;
  color: string;
  label?: string;
}

const SineWave: React.FC<WaveformBadgeProps> = ({
  cx,
  cy,
  width = 48,
  amp = 11,
  invert = false,
  flat = false,
  color,
  label,
}) => {
  const half = width / 2 + 5;
  return (
    <g>
      <line
        x1={cx - half}
        y1={cy}
        x2={cx + half}
        y2={cy}
        stroke="#94a3b8"
        strokeWidth="1.2"
      />
      <line
        x1={cx - half}
        y1={cy - amp - 4}
        x2={cx - half}
        y2={cy + amp + 4}
        stroke="#94a3b8"
        strokeWidth="1.2"
      />
      {flat ? (
        <line
          x1={cx - width / 2}
          y1={cy}
          x2={cx + width / 2}
          y2={cy}
          stroke={color}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      ) : (
        <path
          d={buildSinePath(cx, cy, width, amp, invert)}
          fill="none"
          stroke={color}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {label && (
        <text
          x={cx}
          y={cy + amp + 14}
          textAnchor="middle"
          fill={color}
          fontSize="9.8"
          fontWeight="700"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(label, 9.8)}
        </text>
      )}
    </g>
  );
};

const NmosPairSymbols: React.FC<{ m1Width?: number; m2Width?: number }> = ({
  m1Width = 2.1,
  m2Width = 2.1,
}) => (
  <g>
    {/* M1 (left, drain/source x=240, gate x=212, center y=198) */}
    <line x1="212" y1="182" x2="212" y2="214" stroke="#0f172a" strokeWidth="2.8" />
    <line x1="219" y1="179" x2="219" y2="217" stroke="#0f172a" strokeWidth={m1Width} />
    <line x1="219" y1="184" x2="240" y2="184" stroke="#0f172a" strokeWidth="2.1" />
    <line x1="219" y1="212" x2="240" y2="212" stroke="#0f172a" strokeWidth="2.1" />
    <polygon points="229,208 238,212 229,216" fill="#0f172a" />
    <circle cx="228" cy="198" r="24" fill="none" stroke="#cbd5e1" strokeWidth="1.2" />
    <text
      x="257"
      y="202"
      fill="#102a4c"
      fontSize="12"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('M1', 12)}
    </text>

    {/* M2 (right, drain/source x=540, gate x=568, center y=198) */}
    <line x1="568" y1="182" x2="568" y2="214" stroke="#0f172a" strokeWidth="2.8" />
    <line x1="561" y1="179" x2="561" y2="217" stroke="#0f172a" strokeWidth={m2Width} />
    <line x1="561" y1="184" x2="540" y2="184" stroke="#0f172a" strokeWidth="2.1" />
    <line x1="561" y1="212" x2="540" y2="212" stroke="#0f172a" strokeWidth="2.1" />
    <polygon points="551,208 542,212 551,216" fill="#0f172a" />
    <circle cx="552" cy="198" r="24" fill="none" stroke="#cbd5e1" strokeWidth="1.2" />
    <text
      x="523"
      y="202"
      textAnchor="end"
      fill="#102a4c"
      fontSize="12"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('M2', 12)}
    </text>
  </g>
);

const CurrentBarSide: React.FC<{
  x: number;
  y: number;
  pct: number;
  color: string;
  label: string;
}> = ({ x, y, pct, color, label }) => {
  const h = 110;
  const fillH = Math.max(4, (pct / 100) * h);
  return (
    <g>
      <text
        x={x + 15}
        y={y - 7}
        textAnchor="middle"
        fill={color}
        fontSize="9.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(label, 9.5)}
      </text>
      <rect x={x} y={y} width="30" height={h} rx="5" fill="#e2e8f0" />
      <rect
        x={x}
        y={y + (h - fillH)}
        width="30"
        height={fillH}
        rx="5"
        fill={color}
      />
      <text
        x={x + 15}
        y={y + h + 13}
        textAnchor="middle"
        fill="#334155"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {pct}%
      </text>
    </g>
  );
};

/** Parallel tail current source ISS || RSS with VCS and -VSS */
const TailSourceBlock: React.FC = () => (
  <g>
    {/* Split wire from Node S (390, 248) */}
    <line x1="390" y1="248" x2="390" y2="270" stroke="#0f172a" strokeWidth="2.1" />
    <line x1="362" y1="270" x2="418" y2="270" stroke="#0f172a" strokeWidth="2.1" />
    <circle cx="390" cy="270" r="2.8" fill="#0f172a" />

    {/* Left branch: ISS current source */}
    <line x1="362" y1="270" x2="362" y2="281" stroke="#0f172a" strokeWidth="2" />
    <circle cx="362" cy="295" r="14" fill="#fffbeb" stroke="#b91c1c" strokeWidth="2.1" />
    <line x1="362" y1="286" x2="362" y2="299" stroke="#b91c1c" strokeWidth="2" />
    <polygon points="362,305 357,297 367,297" fill="#b91c1c" />
    <text
      x="342"
      y="299"
      textAnchor="end"
      fill="#991b1b"
      fontSize="11.5"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('ISS', 11.5)}
    </text>
    <line x1="362" y1="309" x2="362" y2="320" stroke="#0f172a" strokeWidth="2" />

    {/* Right branch: RSS resistance */}
    <line x1="418" y1="270" x2="418" y2="279" stroke="#0f172a" strokeWidth="2" />
    <rect
      x="409"
      y="279"
      width="18"
      height="32"
      rx="2.5"
      fill="#ffffff"
      stroke="#0f172a"
      strokeWidth="2"
    />
    <text
      x="433"
      y="299"
      fill="#1e293b"
      fontSize="11"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('RSS', 11)}
    </text>
    <line x1="418" y1="311" x2="418" y2="320" stroke="#0f172a" strokeWidth="2" />

    {/* Rejoin bar + VCS voltage bracket */}
    <line x1="362" y1="320" x2="418" y2="320" stroke="#0f172a" strokeWidth="2.1" />
    <circle cx="390" cy="320" r="2.8" fill="#0f172a" />

    <path
      d="M466,272 L473,272 L473,318 L466,318"
      fill="none"
      stroke="#0f766e"
      strokeWidth="1.5"
    />
    <text
      x="479"
      y="299"
      fill="#0f766e"
      fontSize="10.2"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('VCS', 10.2)}
    </text>

    {/* -VSS rail terminal */}
    <line x1="390" y1="320" x2="390" y2="332" stroke="#0f172a" strokeWidth="2.1" />
    <circle cx="390" cy="336" r="3.8" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
    <text
      x="378"
      y="340"
      textAnchor="end"
      fill="#b91c1c"
      fontSize="11.5"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      −{renderSvgNotation('VSS', 11.5)}
    </text>
  </g>
);

export interface MosDiffModeExcitationSvgProps {
  /** Matches the topic's differential output definition: v2-v1 (Topic 1.9) or v1-v2 (Topic 1.10). */
  outputPolarity?: 'v2-v1' | 'v1-v2';
  /** Optional Case A (VG1 > VG2) / Case B (VG1 < VG2) state for Topic 1.9 unified diagram. */
  diffCase?: 'A' | 'B';
  /** Show live ID1 / ID2 tail-current split bars on the outer margins. */
  showCurrentBars?: boolean;
}

/**
 * Unified textbook MOS Differential-Mode circuit containing ALL voltage and current
 * components (VDD, RD1/RD2, ID1/ID2, VD1/VD2, Vod, VG1/VG2, RS1/RS2, Node S,
 * ISS || RSS, VCS, -VSS), center-tap transformer excitation, and sine waveforms.
 */
export const MosDiffModeExcitationSvg: React.FC<MosDiffModeExcitationSvgProps> = ({
  outputPolarity = 'v2-v1',
  diffCase,
  showCurrentBars = false,
}) => {
  const isV1MinusV2 = outputPolarity === 'v1-v2';
  const isCaseB = diffCase === 'B';

  const bannerText =
    diffCase === 'A'
      ? 'DIFFERENTIAL MODE · CASE A (VG1 > VG2):  ID1 ↑ | ID2 ↓ | VD1 ↓ | VD2 ↑ | Vod > 0'
      : diffCase === 'B'
        ? 'DIFFERENTIAL MODE · CASE B (VG1 < VG2):  ID1 ↓ | ID2 ↑ | VD1 ↑ | VD2 ↓ | Vod < 0'
        : 'MOS DIFFERENTIAL-MODE OPERATION:  180° Out-of-Phase Inputs  |  Amplified Output vo';

  const id1Text =
    diffCase === 'A' ? 'ISS/2 + ΔI' : diffCase === 'B' ? 'ISS/2 − ΔI' : 'ID1';
  const id2Text =
    diffCase === 'A' ? 'ISS/2 − ΔI' : diffCase === 'B' ? 'ISS/2 + ΔI' : 'ID2';
  const id1Color = diffCase === 'A' ? '#4f46e5' : diffCase === 'B' ? '#64748b' : '#4f46e5';
  const id2Color = diffCase === 'B' ? '#059669' : diffCase === 'A' ? '#64748b' : '#059669';

  const vd1Text = diffCase === 'A' ? 'VD1 ↓' : diffCase === 'B' ? 'VD1 ↑' : 'D1 (vo1)';
  const vd2Text = diffCase === 'A' ? 'VD2 ↑' : diffCase === 'B' ? 'VD2 ↓' : 'D2 (vo2)';
  const vd1Note =
    diffCase === 'A' ? '−ΔI·RD' : diffCase === 'B' ? '+ΔI·RD' : '';
  const vd2Note =
    diffCase === 'A' ? '+ΔI·RD' : diffCase === 'B' ? '−ΔI·RD' : '';

  const vg1Label =
    diffCase === 'A' ? 'VG1↑ (+vid/2)' : diffCase === 'B' ? 'VG1↓ (−vid/2)' : 'vg1 (+vid/2)';
  const vg2Label =
    diffCase === 'A' ? 'VG2↓ (−vid/2)' : diffCase === 'B' ? 'VG2↑ (+vid/2)' : 'vg2 (−vid/2)';

  const outLabel =
    diffCase === 'A'
      ? 'Vod = VD2 − VD1 (+)'
      : diffCase === 'B'
        ? 'Vod = VD2 − VD1 (−)'
        : isV1MinusV2
          ? 'vo = vo1 − vo2'
          : 'vo = vo2 − vo1';

  // Wave inversions follow Case A / Case B polarity cleanly
  const gate1Invert = isCaseB;
  const gate2Invert = !isCaseB;
  const drain1Invert = !gate1Invert; // Common-source inversion
  const drain2Invert = !gate2Invert;
  const bigOutInvert = isV1MinusV2 ? !drain1Invert : !drain2Invert;

  const pct1 = diffCase === 'A' ? 70 : diffCase === 'B' ? 30 : 50;
  const pct2 = 100 - pct1;

  return (
    <svg
      viewBox="0 0 780 462"
      className="w-full h-auto block"
      role="img"
      aria-label="Unified MOS differential-mode circuit showing VDD, RD1, RD2, drain currents ID1 and ID2, drain voltages VD1 and VD2, input resistors RS1 and RS2, parallel tail source ISS and RSS with VCS and -VSS, center-tap transformer excitation, and input/output sine waveforms"
    >
      <defs>
        <marker
          id="mos-dm-arrow"
          viewBox="0 0 8 8"
          refX="6"
          refY="4"
          markerWidth="5.5"
          markerHeight="5.5"
          orient="auto"
        >
          <path d="M0,1 L7,4 L0,7 z" fill="#475569" />
        </marker>
      </defs>

      {/* Header bar */}
      <rect
        x="18"
        y="10"
        width="744"
        height="26"
        rx="6"
        fill="#eef2ff"
        stroke="#a5b4fc"
        strokeWidth="1.5"
      />
      <text
        x="390"
        y="27"
        textAnchor="middle"
        fill="#312e81"
        fontSize="10.8"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(bannerText, 10.8)}
      </text>

      {/* Optional live tail-current split bars in wide outer margins */}
      {showCurrentBars && (
        <>
          <CurrentBarSide x={28} y={144} pct={pct1} color={id1Color} label="ID1" />
          <CurrentBarSide x={722} y={144} pct={pct2} color={id2Color} label="ID2" />
        </>
      )}

      {/* +VDD supply terminal and top rail */}
      <text
        x="390"
        y="53"
        textAnchor="middle"
        fill="#b91c1c"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        +{renderSvgNotation('VDD', 12)}
      </text>
      <circle cx="390" cy="60" r="3.8" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
      <line x1="390" y1="64" x2="390" y2="71" stroke="#b91c1c" strokeWidth="2.2" />
      <line x1="240" y1="71" x2="540" y2="71" stroke="#b91c1c" strokeWidth="2.4" />

      {/* Left RD1 branch + ID1 current arrow */}
      <line x1="240" y1="71" x2="240" y2="82" stroke="#0f172a" strokeWidth="2.1" />
      <rect
        x="231"
        y="82"
        width="18"
        height="36"
        rx="2.5"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2"
      />
      <text
        x="223"
        y="96"
        textAnchor="end"
        fill="#1e293b"
        fontSize="11.2"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('RD1 = RD', 11.2)}
      </text>
      <line x1="240" y1="118" x2="240" y2="184" stroke="#0f172a" strokeWidth="2.1" />
      {/* ID1 downward current arrow */}
      <line x1="226" y1="108" x2="226" y2="128" stroke={id1Color} strokeWidth="2" />
      <polygon points="226,133 222,126 230,126" fill={id1Color} />
      <text
        x="219"
        y="124"
        textAnchor="end"
        fill={id1Color}
        fontSize="10.2"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(id1Text, 10.2)}
      </text>

      {/* Right RD2 branch + ID2 current arrow */}
      <line x1="540" y1="71" x2="540" y2="82" stroke="#0f172a" strokeWidth="2.1" />
      <rect
        x="531"
        y="82"
        width="18"
        height="36"
        rx="2.5"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2"
      />
      <text
        x="557"
        y="96"
        fill="#1e293b"
        fontSize="11.2"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('RD2 = RD', 11.2)}
      </text>
      <line x1="540" y1="118" x2="540" y2="184" stroke="#0f172a" strokeWidth="2.1" />
      {/* ID2 downward current arrow */}
      <line x1="554" y1="108" x2="554" y2="128" stroke={id2Color} strokeWidth="2" />
      <polygon points="554,133 550,126 558,126" fill={id2Color} />
      <text
        x="561"
        y="124"
        fill={id2Color}
        fontSize="10.2"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(id2Text, 10.2)}
      </text>

      {/* Drain nodes D1 & D2 + labels + inward output terminals */}
      <circle cx="240" cy="148" r="3.8" fill="#059669" />
      <text
        x="228"
        y="151"
        textAnchor="end"
        fill="#065f46"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(vd1Text, 11)}
      </text>
      {vd1Note && (
        <text
          x="228"
          y="164"
          textAnchor="end"
          fill="#475569"
          fontSize="9.5"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(vd1Note, 9.5)}
        </text>
      )}
      <line x1="240" y1="148" x2="354" y2="148" stroke="#059669" strokeWidth="2.1" />
      <circle cx="358" cy="148" r="4" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
      <text
        x="358"
        y="163"
        textAnchor="middle"
        fill="#065f46"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {isV1MinusV2 ? '+' : '−'}
      </text>

      <circle cx="540" cy="148" r="3.8" fill="#059669" />
      <text
        x="552"
        y="151"
        fill="#065f46"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(vd2Text, 11)}
      </text>
      {vd2Note && (
        <text
          x="552"
          y="164"
          fill="#475569"
          fontSize="9.5"
          fontWeight="600"
          fontFamily="IBM Plex Mono, monospace"
        >
          {renderSvgNotation(vd2Note, 9.5)}
        </text>
      )}
      <line x1="540" y1="148" x2="426" y2="148" stroke="#059669" strokeWidth="2.1" />
      <circle cx="422" cy="148" r="4" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
      <text
        x="422"
        y="163"
        textAnchor="middle"
        fill="#065f46"
        fontSize="12"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {isV1MinusV2 ? '−' : '+'}
      </text>

      {/* Output label */}
      <text
        x="390"
        y="140"
        textAnchor="middle"
        fill="#047857"
        fontSize="10.8"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation(outLabel, 10.8)}
      </text>

      {/* Opposite-phase amplified drain waveforms */}
      <SineWave cx={308} cy={106} width={46} amp={11} invert={drain1Invert} color="#059669" />
      <path
        d="M280,115 Q261,124 246,142"
        fill="none"
        stroke="#475569"
        strokeWidth="1.2"
        markerEnd="url(#mos-dm-arrow)"
      />
      <SineWave cx={472} cy={106} width={46} amp={11} invert={drain2Invert} color="#059669" />
      <path
        d="M500,115 Q519,124 534,142"
        fill="none"
        stroke="#475569"
        strokeWidth="1.2"
        markerEnd="url(#mos-dm-arrow)"
      />

      {/* Big amplified differential output waveform */}
      <SineWave
        cx={390}
        cy={196}
        width={68}
        amp={21}
        invert={bigOutInvert}
        color="#047857"
      />
      <text
        x="390"
        y="231"
        textAnchor="middle"
        fill="#065f46"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('Amplified output vo', 9.5)}
      </text>

      {/* NMOS pair */}
      <NmosPairSymbols
        m1Width={diffCase === 'A' ? 3.2 : diffCase === 'B' ? 1.6 : 2.1}
        m2Width={diffCase === 'B' ? 3.2 : diffCase === 'A' ? 1.6 : 2.1}
      />

      {/* Gate inputs with RS1 & RS2 */}
      <line x1="174" y1="198" x2="212" y2="198" stroke="#4f46e5" strokeWidth="2.1" />
      <rect
        x="128"
        y="190"
        width="46"
        height="16"
        rx="2.5"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="1.9"
      />
      <text
        x="151"
        y="183"
        textAnchor="middle"
        fill="#1e293b"
        fontSize="11.2"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('RS1', 11.2)}
      </text>
      <line x1="96" y1="198" x2="128" y2="198" stroke="#4f46e5" strokeWidth="2.1" />

      <line x1="568" y1="198" x2="606" y2="198" stroke="#4f46e5" strokeWidth="2.1" />
      <rect
        x="606"
        y="190"
        width="46"
        height="16"
        rx="2.5"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="1.9"
      />
      <text
        x="629"
        y="183"
        textAnchor="middle"
        fill="#1e293b"
        fontSize="11.2"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('RS2', 11.2)}
      </text>
      <line x1="652" y1="198" x2="684" y2="198" stroke="#4f46e5" strokeWidth="2.1" />

      {/* Input gate sine waves */}
      <SineWave
        cx={151}
        cy={238}
        width={42}
        amp={10}
        invert={gate1Invert}
        color="#4f46e5"
        label={vg1Label}
      />
      <SineWave
        cx={629}
        cy={238}
        width={42}
        amp={10}
        invert={gate2Invert}
        color="#4f46e5"
        label={vg2Label}
      />

      {/* Shared source node S */}
      <line x1="240" y1="212" x2="240" y2="248" stroke="#d97706" strokeWidth="2.2" />
      <line x1="540" y1="212" x2="540" y2="248" stroke="#d97706" strokeWidth="2.2" />
      <line x1="240" y1="248" x2="540" y2="248" stroke="#d97706" strokeWidth="2.6" />
      <circle cx="390" cy="248" r="3.6" fill="#d97706" />
      <text
        x="306"
        y="264"
        textAnchor="middle"
        fill="#92400e"
        fontSize="9.8"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        Node S: {renderSvgNotation('VS (vs = 0 AC)', 9.8)}
      </text>
      <text
        x="476"
        y="264"
        textAnchor="middle"
        fill="#991b1b"
        fontSize="9.8"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('ID1 + ID2 = ISS', 9.8)}
      </text>

      {/* Parallel tail source ISS || RSS + VCS + -VSS */}
      <TailSourceBlock />

      {/* Outer wires connecting RS1 & RS2 down to center-tap transformer secondary */}
      <path
        d="M96,198 L96,384 L336,384"
        fill="none"
        stroke="#4f46e5"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M684,198 L684,384 L444,384"
        fill="none"
        stroke="#4f46e5"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />

      {/* Transformer secondary winding (6 arcs, center tap at x=390) */}
      <path
        d="M336,384 A9,10 0 0,1 354,384 A9,10 0 0,1 372,384 A9,10 0 0,1 390,384 A9,10 0 0,1 408,384 A9,10 0 0,1 426,384 A9,10 0 0,1 444,384"
        fill="none"
        stroke="#0f172a"
        strokeWidth="2.1"
      />
      {/* Center tap to ground (sits cleanly above secondary wire) */}
      <circle cx="390" cy="384" r="2.6" fill="#0f172a" />
      <path
        d="M390,384 L390,356 L484,356 L484,364"
        fill="none"
        stroke="#0f172a"
        strokeWidth="1.9"
      />
      <line x1="472" y1="364" x2="496" y2="364" stroke="#0f172a" strokeWidth="2.1" />
      <line x1="476" y1="369" x2="492" y2="369" stroke="#0f172a" strokeWidth="1.7" />
      <line x1="480" y1="374" x2="488" y2="374" stroke="#0f172a" strokeWidth="1.4" />

      {/* Magnetic core lines */}
      <line x1="336" y1="393" x2="444" y2="393" stroke="#334155" strokeWidth="2" />
      <line x1="336" y1="398" x2="444" y2="398" stroke="#334155" strokeWidth="2" />

      {/* Center-tap label with pointer */}
      <path
        d="M500,396 L452,396"
        fill="none"
        stroke="#475569"
        strokeWidth="1.3"
        markerEnd="url(#mos-dm-arrow)"
      />
      <text
        x="506"
        y="400"
        fill="#334155"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        Center-tap transformer
      </text>

      {/* Primary winding (5 arcs) */}
      <path
        d="M345,407 A9,10 0 0,0 363,407 A9,10 0 0,0 381,407 A9,10 0 0,0 399,407 A9,10 0 0,0 417,407 A9,10 0 0,0 435,407"
        fill="none"
        stroke="#0f172a"
        strokeWidth="2.1"
      />
      {/* AC Source connected to primary */}
      <path
        d="M345,407 L345,436 L376,436"
        fill="none"
        stroke="#4f46e5"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M435,407 L435,436 L404,436"
        fill="none"
        stroke="#4f46e5"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="390" cy="436" r="14" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.1" />
      <path
        d={buildSinePath(390, 436, 18, 5, false, 24)}
        fill="none"
        stroke="#3730a3"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <text
        x="452"
        y="440"
        fill="#3730a3"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        AC Source ({renderSvgNotation('vid', 11)})
      </text>
    </svg>
  );
};

export interface MosCommonModeExcitationSvgProps {
  /** Show equal 50% / 50% tail-current split bars on outer margins. */
  showCurrentBars?: boolean;
}

/**
 * Unified textbook MOS Common-Mode circuit containing ALL voltage and current
 * components (VDD, RD1/RD2, ID1 = ID2 = ISS/2, VD1/VD2, Vod = 0, VG1 = VG2 = VCM,
 * RS1/RS2, Node S: VS = VCM − VGS, ISS || RSS, VCS, -VSS), single AC source,
 * and equal in-phase input/drain sine waveforms.
 */
export const MosCommonModeExcitationSvg: React.FC<MosCommonModeExcitationSvgProps> = ({
  showCurrentBars = false,
}) => (
  <svg
    viewBox="0 0 780 434"
    className="w-full h-auto block"
    role="img"
    aria-label="Unified MOS common-mode circuit showing VDD, RD1, RD2, equal currents ID1 = ID2 = ISS/2, unchanged drain voltages VD1 and VD2, input resistors RS1 and RS2, parallel tail source ISS and RSS with VCS and -VSS, single AC source vcm driving both gates in phase, equal in-phase drain waveforms, and zero differential output voltage"
  >
    <defs>
      <marker
        id="mos-cm-arrow"
        viewBox="0 0 8 8"
        refX="6"
        refY="4"
        markerWidth="5.5"
        markerHeight="5.5"
        orient="auto"
      >
        <path d="M0,1 L7,4 L0,7 z" fill="#475569" />
      </marker>
    </defs>

    {/* Header bar */}
    <rect
      x="18"
      y="10"
      width="744"
      height="26"
      rx="6"
      fill="#f0f9ff"
      stroke="#7dd3fc"
      strokeWidth="1.5"
    />
    <text
      x="390"
      y="27"
      textAnchor="middle"
      fill="#0c4a6e"
      fontSize="10.8"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation(
        'COMMON-MODE (VG1 = VG2 = VCM):  ID1 = ID2 = ISS/2  |  VD1 = VD2  |  Vod = 0 V',
        10.8
      )}
    </text>

    {/* Optional equal 50% / 50% current bars */}
    {showCurrentBars && (
      <>
        <CurrentBarSide x={28} y={144} pct={50} color="#0284c7" label="ID1" />
        <CurrentBarSide x={722} y={144} pct={50} color="#0284c7" label="ID2" />
      </>
    )}

    {/* +VDD supply terminal and top rail */}
    <text
      x="390"
      y="53"
      textAnchor="middle"
      fill="#b91c1c"
      fontSize="12"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      +{renderSvgNotation('VDD', 12)}
    </text>
    <circle cx="390" cy="60" r="3.8" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
    <line x1="390" y1="64" x2="390" y2="71" stroke="#b91c1c" strokeWidth="2.2" />
    <line x1="240" y1="71" x2="540" y2="71" stroke="#b91c1c" strokeWidth="2.4" />

    {/* Left RD1 branch + ID1 = ISS/2 */}
    <line x1="240" y1="71" x2="240" y2="82" stroke="#0f172a" strokeWidth="2.1" />
    <rect
      x="231"
      y="82"
      width="18"
      height="36"
      rx="2.5"
      fill="#ffffff"
      stroke="#0f172a"
      strokeWidth="2"
    />
    <text
      x="223"
      y="96"
      textAnchor="end"
      fill="#1e293b"
      fontSize="11.2"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('RD1 = RD', 11.2)}
    </text>
    <line x1="240" y1="118" x2="240" y2="184" stroke="#0f172a" strokeWidth="2.1" />
    <line x1="226" y1="108" x2="226" y2="128" stroke="#0284c7" strokeWidth="2" />
    <polygon points="226,133 222,126 230,126" fill="#0284c7" />
    <text
      x="219"
      y="124"
      textAnchor="end"
      fill="#0284c7"
      fontSize="10.2"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('ID1 = ISS/2', 10.2)}
    </text>

    {/* Right RD2 branch + ID2 = ISS/2 */}
    <line x1="540" y1="71" x2="540" y2="82" stroke="#0f172a" strokeWidth="2.1" />
    <rect
      x="531"
      y="82"
      width="18"
      height="36"
      rx="2.5"
      fill="#ffffff"
      stroke="#0f172a"
      strokeWidth="2"
    />
    <text
      x="557"
      y="96"
      fill="#1e293b"
      fontSize="11.2"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('RD2 = RD', 11.2)}
    </text>
    <line x1="540" y1="118" x2="540" y2="184" stroke="#0f172a" strokeWidth="2.1" />
    <line x1="554" y1="108" x2="554" y2="128" stroke="#0284c7" strokeWidth="2" />
    <polygon points="554,133 550,126 558,126" fill="#0284c7" />
    <text
      x="561"
      y="124"
      fill="#0284c7"
      fontSize="10.2"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('ID2 = ISS/2', 10.2)}
    </text>

    {/* Drain nodes D1 & D2 + inward output terminals */}
    <circle cx="240" cy="148" r="3.8" fill="#0284c7" />
    <text
      x="228"
      y="151"
      textAnchor="end"
      fill="#0369a1"
      fontSize="11"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('VD1', 11)}
    </text>
    <text
      x="228"
      y="164"
      textAnchor="end"
      fill="#475569"
      fontSize="9.3"
      fontWeight="600"
      fontFamily="IBM Plex Mono, monospace"
    >
      Unchanged
    </text>
    <line x1="240" y1="148" x2="354" y2="148" stroke="#0284c7" strokeWidth="2.1" />
    <circle cx="358" cy="148" r="4" fill="#f0f9ff" stroke="#0284c7" strokeWidth="2" />

    <circle cx="540" cy="148" r="3.8" fill="#0284c7" />
    <text
      x="552"
      y="151"
      fill="#0369a1"
      fontSize="11"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('VD2', 11)}
    </text>
    <text
      x="552"
      y="164"
      fill="#475569"
      fontSize="9.3"
      fontWeight="600"
      fontFamily="IBM Plex Mono, monospace"
    >
      Unchanged
    </text>
    <line x1="540" y1="148" x2="426" y2="148" stroke="#0284c7" strokeWidth="2.1" />
    <circle cx="422" cy="148" r="4" fill="#f0f9ff" stroke="#0284c7" strokeWidth="2" />

    {/* Output label */}
    <text
      x="390"
      y="140"
      textAnchor="middle"
      fill="#0369a1"
      fontSize="10.8"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('Vod = VD2 − VD1', 10.8)}
    </text>

    {/* Equal in-phase drain waveforms */}
    <SineWave cx={308} cy={106} width={46} amp={10} invert={true} color="#0284c7" />
    <path
      d="M280,115 Q261,124 246,142"
      fill="none"
      stroke="#475569"
      strokeWidth="1.2"
      markerEnd="url(#mos-cm-arrow)"
    />
    <SineWave cx={472} cy={106} width={46} amp={10} invert={true} color="#0284c7" />
    <path
      d="M500,115 Q519,124 534,142"
      fill="none"
      stroke="#475569"
      strokeWidth="1.2"
      markerEnd="url(#mos-cm-arrow)"
    />
    <text
      x="390"
      y="102"
      textAnchor="middle"
      fill="#0369a1"
      fontSize="9"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      Same phase
    </text>
    <text
      x="390"
      y="113"
      textAnchor="middle"
      fill="#0369a1"
      fontSize="9"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      &amp; amplitude
    </text>

    {/* Zero differential output */}
    <SineWave cx={390} cy={188} width={56} amp={9} flat={true} color="#0369a1" />
    <text
      x="390"
      y="214"
      textAnchor="middle"
      fill="#0c4a6e"
      fontSize="11.2"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      Zero ({renderSvgNotation('Vod = 0 V', 10.8)})
    </text>

    {/* NMOS pair */}
    <NmosPairSymbols m1Width={2.2} m2Width={2.2} />

    {/* Gate inputs with RS1 & RS2 */}
    <line x1="174" y1="198" x2="212" y2="198" stroke="#4f46e5" strokeWidth="2.1" />
    <rect
      x="128"
      y="190"
      width="46"
      height="16"
      rx="2.5"
      fill="#ffffff"
      stroke="#0f172a"
      strokeWidth="1.9"
    />
    <text
      x="151"
      y="183"
      textAnchor="middle"
      fill="#1e293b"
      fontSize="11.2"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('RS1', 11.2)}
    </text>
    <line x1="96" y1="198" x2="128" y2="198" stroke="#4f46e5" strokeWidth="2.1" />

    <line x1="568" y1="198" x2="606" y2="198" stroke="#4f46e5" strokeWidth="2.1" />
    <rect
      x="606"
      y="190"
      width="46"
      height="16"
      rx="2.5"
      fill="#ffffff"
      stroke="#0f172a"
      strokeWidth="1.9"
    />
    <text
      x="629"
      y="183"
      textAnchor="middle"
      fill="#1e293b"
      fontSize="11.2"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('RS2', 11.2)}
    </text>
    <line x1="652" y1="198" x2="684" y2="198" stroke="#4f46e5" strokeWidth="2.1" />

    {/* Identical in-phase gate sine waves */}
    <SineWave
      cx={151}
      cy={238}
      width={42}
      amp={10}
      invert={false}
      color="#4f46e5"
      label="VG1 = VCM"
    />
    <SineWave
      cx={629}
      cy={238}
      width={42}
      amp={10}
      invert={false}
      color="#4f46e5"
      label="VG2 = VCM"
    />

    {/* Shared source node S */}
    <line x1="240" y1="212" x2="240" y2="248" stroke="#d97706" strokeWidth="2.2" />
    <line x1="540" y1="212" x2="540" y2="248" stroke="#d97706" strokeWidth="2.2" />
    <line x1="240" y1="248" x2="540" y2="248" stroke="#d97706" strokeWidth="2.6" />
    <circle cx="390" cy="248" r="3.6" fill="#d97706" />
    <text
      x="306"
      y="264"
      textAnchor="middle"
      fill="#92400e"
      fontSize="9.8"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('VS = VCM − VGS', 9.8)}
    </text>
    <text
      x="476"
      y="264"
      textAnchor="middle"
      fill="#991b1b"
      fontSize="9.8"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('ID1 + ID2 = ISS', 9.8)}
    </text>

    {/* Parallel tail source ISS || RSS + VCS + -VSS */}
    <TailSourceBlock />

    {/* Outer common wire tying both gates to one AC source vcm */}
    <path
      d="M96,198 L96,368 L586,368"
      fill="none"
      stroke="#4f46e5"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M684,198 L684,368 L586,368"
      fill="none"
      stroke="#4f46e5"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <circle cx="586" cy="368" r="3.8" fill="#4f46e5" />

    {/* Single common AC source vcm to ground */}
    <line x1="586" y1="368" x2="586" y2="378" stroke="#4f46e5" strokeWidth="2.1" />
    <circle cx="586" cy="392" r="14" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.1" />
    <path
      d={buildSinePath(586, 392, 18, 5, false, 24)}
      fill="none"
      stroke="#3730a3"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <line x1="586" y1="406" x2="586" y2="414" stroke="#0f172a" strokeWidth="2" />
    <line x1="573" y1="414" x2="599" y2="414" stroke="#0f172a" strokeWidth="2.2" />
    <line x1="577" y1="419" x2="595" y2="419" stroke="#0f172a" strokeWidth="1.7" />
    <line x1="581" y1="424" x2="591" y2="424" stroke="#0f172a" strokeWidth="1.4" />

    <text
      x="610"
      y="396"
      fill="#3730a3"
      fontSize="11.2"
      fontWeight="700"
      fontFamily="IBM Plex Mono, monospace"
    >
      {renderSvgNotation('VG1 = VG2 = VCM (vcm)', 11.2)}
    </text>
  </svg>
);
