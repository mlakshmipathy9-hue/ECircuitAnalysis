import React from 'react';
import { renderSvgNotation } from '../MathFormula';
import { DarlingtonStageId } from './darlingtonData';

/**
 * All 7 sequential, electrically verified schematics for Topic 1.8 Darlington Pair.
 * Strictly follows the Topic 1.8 notation dictionary:
 *   - DC currents (Stages 1-4): IB1, IC1, IE1, IB2, IC2, IE2
 *   - AC currents (Stages 5-7): ib1, ic1, ie1, ib2, ic2, ie2
 *   - Amber dashed boxes clearly highlight NEW or MODIFIED elements at each stage.
 */

const HighlightBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  badge?: 'NEW' | 'MOD';
  rx?: number;
}> = ({ x, y, w, h, badge, rx = 8 }) => (
  <g>
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={rx}
      fill="#fef3c7"
      fillOpacity="0.42"
      stroke="#d97706"
      strokeWidth="1.5"
      strokeDasharray="5 3"
    />
    {badge && (
      <g>
        <rect
          x={x + w - 34}
          y={y - 8}
          width={32}
          height={14}
          rx={3}
          fill="#d97706"
        />
        <text
          x={x + w - 18}
          y={y + 2}
          textAnchor="middle"
          fill="#ffffff"
          fontSize="8"
          fontWeight="800"
          fontFamily="IBM Plex Mono, monospace"
        >
          {badge}
        </text>
      </g>
    )}
  </g>
);

const GroundSymbol: React.FC<{ x: number; y: number; color?: string }> = ({
  x,
  y,
  color = '#334155',
}) => (
  <g>
    <line x1={x} y1={y} x2={x} y2={y + 10} stroke={color} strokeWidth="2" />
    <line x1={x - 13} y1={y + 10} x2={x + 13} y2={y + 10} stroke={color} strokeWidth="2.2" />
    <line x1={x - 8} y1={y + 15} x2={x + 8} y2={y + 15} stroke={color} strokeWidth="1.8" />
    <line x1={x - 4} y1={y + 20} x2={x + 4} y2={y + 20} stroke={color} strokeWidth="1.5" />
  </g>
);

const TopAcGround: React.FC<{ x: number; y: number; color?: string }> = ({
  x,
  y,
  color = '#b91c1c',
}) => (
  <g>
    <line x1={x} y1={y} x2={x} y2={y - 10} stroke={color} strokeWidth="2" />
    <line x1={x - 12} y1={y - 10} x2={x + 12} y2={y - 10} stroke={color} strokeWidth="2.2" />
    <line x1={x - 7} y1={y - 15} x2={x + 7} y2={y - 15} stroke={color} strokeWidth="1.8" />
    <line x1={x - 3} y1={y - 19} x2={x + 3} y2={y - 19} stroke={color} strokeWidth="1.5" />
  </g>
);

const NpnBjt: React.FC<{
  cx: number;
  cy: number;
  r?: number;
  fill: string;
  stroke: string;
  barColor: string;
}> = ({ cx, cy, r = 24, fill, stroke, barColor }) => {
  const bx = cx - 10;
  const ex = cx + 16;
  const topY = cy - 16;
  const botY = cy + 16;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth="2.3" />
      <line x1={cx - r} y1={cy} x2={bx} y2={cy} stroke={stroke} strokeWidth="2.4" />
      <line x1={bx} y1={cy - 13} x2={bx} y2={cy + 13} stroke={barColor} strokeWidth="3.4" />
      <line x1={bx} y1={cy - 6} x2={ex} y2={topY} stroke={barColor} strokeWidth="2.3" strokeLinecap="round" />
      <line x1={bx} y1={cy + 6} x2={ex} y2={botY} stroke={barColor} strokeWidth="2.3" strokeLinecap="round" />
      <polygon points={`${ex - 2},${botY - 1} ${ex - 11},${botY + 1} ${ex - 8},${botY - 7}`} fill={barColor} />
    </g>
  );
};

export const DarlingtonStageDiagram: React.FC<{ stage: DarlingtonStageId }> = ({
  stage,
}) => {
  /* --------------------------------------------------------------------------
   * STAGE 1: SINGLE COMMON-COLLECTOR TRANSISTOR (Q2 + RE)
   * ------------------------------------------------------------------------*/
  if (stage === 1) {
    return (
      <svg
        viewBox="0 0 820 278"
        className="w-full h-auto block"
        role="img"
        aria-label="Stage 1: Single common-collector NPN transistor Q2 with collector at +VCC, base input IB2, emitter load RE to ground, and output at E2"
      >
        {/* Top +VCC Supply */}
        <line x1="270" y1="28" x2="540" y2="28" stroke="#b91c1c" strokeWidth="2.8" />
        <text x="552" y="33" fill="#b91c1c" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('VCC', 13.5)}
        </text>

        {/* Bottom GND Bus */}
        <line x1="160" y1="244" x2="660" y2="244" stroke="#334155" strokeWidth="2.4" />
        <GroundSymbol x={406} y={244} />
        <text x="670" y="248" fill="#334155" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">GND</text>

        {/* Highlights for starting stage */}
        <HighlightBox x={358} y={84} w={106} h={154} badge="NEW" />

        {/* Collector lead C2 -> +VCC */}
        <line x1="406" y1="28" x2="406" y2="108" stroke="#b91c1c" strokeWidth="2.4" />
        <circle cx="406" cy="28" r="4" fill="#b91c1c" />
        <text x="418" y="64" fill="#b91c1c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ↓ {renderSvgNotation('IC2 = β2·IB2', 11.5)}
        </text>
        <text x="394" y="100" textAnchor="end" fill="#b91c1c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C2', 11)}
        </text>

        {/* Base input B2 */}
        <circle cx="238" cy="124" r="5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="226" y="129" textAnchor="end" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('B2', 12)}
        </text>
        <line x1="243" y1="124" x2="366" y2="124" stroke="#4f46e5" strokeWidth="2.6" />
        <text x="304" y="114" textAnchor="middle" fill="#4338ca" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IB2', 11.5)} →
        </text>

        {/* VBE2 bracket */}
        <path d="M 332 134 L 332 156 L 382 156" fill="none" stroke="#d97706" strokeWidth="1.6" strokeDasharray="3 2" />
        <text x="326" y="150" textAnchor="end" fill="#b45309" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('VBE2 ≈ 0.7 V', 10.8)}
        </text>

        {/* Single Transistor Q2 */}
        <NpnBjt cx={390} cy={124} r={24} fill="#ecfdf5" stroke="#059669" barColor="#065f46" />
        <text x="424" y="129" fill="#065f46" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 13.5)} (CC)
        </text>

        {/* Emitter E2 -> RE -> GND */}
        <line x1="406" y1="140" x2="406" y2="180" stroke="#059669" strokeWidth="2.6" />
        <circle cx="406" cy="162" r="4.2" fill="#059669" />
        <text x="394" y="170" textAnchor="end" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E2', 11)}
        </text>
        <text x="418" y="155" fill="#047857" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ↓ {renderSvgNotation('IE2 = (β2+1)IB2', 11)}
        </text>

        <rect x="396" y="180" width="20" height="44" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2.1" />
        <text x="386" y="207" textAnchor="end" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 12)}
        </text>
        <line x1="406" y1="224" x2="406" y2="244" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="406" cy="244" r="3.8" fill="#0f172a" />

        {/* Output Tap at E2 */}
        <line x1="406" y1="162" x2="594" y2="162" stroke="#059669" strokeWidth="2.5" />
        <circle cx="600" cy="162" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
        <text x="614" y="167" fill="#065f46" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Output ({renderSvgNotation('VE2', 12)})
        </text>

        {/* Bottom note inside SVG */}
        <rect x="24" y="54" width="180" height="44" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
        <text x="114" y="72" textAnchor="middle" fill="#334155" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          LIMITATION OF 1 BJT
        </text>
        <text x="114" y="88" textAnchor="middle" fill="#64748b" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
          Gain = {renderSvgNotation('β2', 9.5)} (only ~100)
        </text>
      </svg>
    );
  }

  /* --------------------------------------------------------------------------
   * STAGE 2: TWO-TRANSISTOR DARLINGTON CONNECTION (Q1 + Q2 + SUPER-BJT SYMBOL)
   * ------------------------------------------------------------------------*/
  if (stage === 2) {
    return (
      <svg
        viewBox="0 0 820 286"
        className="w-full h-auto block"
        role="img"
        aria-label="Stage 2: Two-transistor Darlington pair showing newly added driver Q1 feeding Q2 base directly, shared collector C1=C2 at +VCC, and equivalent 3-terminal Super-BJT symbol"
      >
        {/* Top +VCC Supply */}
        <line x1="186" y1="28" x2="430" y2="28" stroke="#b91c1c" strokeWidth="2.8" />
        <text x="442" y="33" fill="#b91c1c" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('VCC', 13.5)}
        </text>

        {/* Bottom GND Bus */}
        <line x1="60" y1="252" x2="540" y2="252" stroke="#334155" strokeWidth="2.4" />
        <GroundSymbol x={386} y={252} />

        {/* Highlight newly added Q1 + C1=C2 + E1=B2 */}
        <HighlightBox x={198} y={64} w={132} h={108} badge="NEW" />

        {/* Shared Collector Rail C1 = C2 */}
        <line x1="266" y1="28" x2="266" y2="88" stroke="#b91c1c" strokeWidth="2.4" />
        <circle cx="266" cy="28" r="4" fill="#b91c1c" />
        <text x="274" y="54" fill="#b91c1c" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ↓ {renderSvgNotation('IC1', 10.2)}
        </text>
        <line x1="386" y1="28" x2="386" y2="128" stroke="#b91c1c" strokeWidth="2.4" />
        <circle cx="386" cy="28" r="4" fill="#b91c1c" />
        <text x="394" y="54" fill="#b91c1c" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ↓ {renderSvgNotation('IC2', 10.2)}
        </text>
        <text x="326" y="42" textAnchor="middle" fill="#b91c1c" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C1 = C2', 10.2)}
        </text>

        {/* Input Base B1 -> Q1 */}
        <circle cx="96" cy="104" r="5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="84" y="109" textAnchor="end" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('B1', 12)}
        </text>
        <line x1="101" y1="104" x2="226" y2="104" stroke="#4f46e5" strokeWidth="2.6" />
        <text x="152" y="94" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IB1', 11)} →
        </text>

        {/* Q1 NPN */}
        <NpnBjt cx={250} cy={104} r={24} fill="#eef2ff" stroke="#4f46e5" barColor="#312e81" />
        <text x="234" y="79" textAnchor="end" fill="#312e81" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 12)}
        </text>

        {/* Direct E1 -> B2 link */}
        <path d="M 266 120 L 266 144 L 346 144" fill="none" stroke="#d97706" strokeWidth="2.8" strokeLinejoin="round" />
        <circle cx="298" cy="144" r="3.6" fill="#d97706" />
        <text x="304" y="160" textAnchor="middle" fill="#b45309" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E1 = B2', 10.2)}
        </text>
        <text x="304" y="136" textAnchor="middle" fill="#b45309" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IE1 = IB2', 9.8)}
        </text>

        {/* Q2 NPN */}
        <NpnBjt cx={370} cy={144} r={24} fill="#ecfdf5" stroke="#059669" barColor="#065f46" />
        <text x="404" y="149" fill="#065f46" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 12)}
        </text>

        {/* Two junction drops VBE1 + VBE2 */}
        <path d="M 192 114 L 192 190 L 378 190" fill="none" stroke="#d97706" strokeWidth="1.5" strokeDasharray="3 2" />
        <text x="184" y="176" textAnchor="end" fill="#92400e" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('VBE1 + VBE2', 9.8)}
        </text>
        <text x="184" y="190" textAnchor="end" fill="#92400e" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ≈ 1.4 V
        </text>

        {/* Emitter E2 -> RE -> GND */}
        <line x1="386" y1="160" x2="386" y2="196" stroke="#059669" strokeWidth="2.6" />
        <circle cx="386" cy="178" r="4.2" fill="#059669" />
        <text x="398" y="174" fill="#047857" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ↓ {renderSvgNotation('IE2', 10.2)}
        </text>
        <rect x="376" y="196" width="20" height="40" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2.1" />
        <text x="368" y="220" textAnchor="end" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 11.5)}
        </text>
        <line x1="386" y1="236" x2="386" y2="252" stroke="#0f172a" strokeWidth="2.2" />
        <circle cx="386" cy="252" r="3.8" fill="#0f172a" />

        {/* Output Tap */}
        <line x1="386" y1="178" x2="504" y2="178" stroke="#059669" strokeWidth="2.4" />
        <circle cx="510" cy="178" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.4" />
        <text x="520" y="182" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E2', 11)}
        </text>

        {/* Divider & Equivalent 3-Terminal Super-BJT Symbol */}
        <line x1="566" y1="18" x2="566" y2="266" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="4 4" />
        <rect x="586" y="22" width="218" height="236" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="695" y="42" textAnchor="middle" fill="#102a4c" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          EQUIVALENT SUPER-BJT
        </text>
        {/* Top Collector C */}
        <line x1="708" y1="68" x2="708" y2="108" stroke="#b91c1c" strokeWidth="2.4" />
        <circle cx="708" cy="68" r="4" fill="#ffffff" stroke="#b91c1c" strokeWidth="2" />
        <text x="720" y="72" fill="#b91c1c" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C1 = C2', 10.5)}
        </text>
        {/* Base B1 */}
        <line x1="628" y1="138" x2="668" y2="138" stroke="#4f46e5" strokeWidth="2.4" />
        <circle cx="628" cy="138" r="4" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
        <text x="628" y="127" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('B1', 10.5)}
        </text>
        {/* Composite circle */}
        <circle cx="696" cy="138" r="42" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" />
        <line x1="680" y1="116" x2="680" y2="160" stroke="#0f172a" strokeWidth="3.6" />
        <line x1="668" y1="138" x2="680" y2="138" stroke="#4f46e5" strokeWidth="2.2" />
        <line x1="680" y1="128" x2="708" y2="108" stroke="#0f172a" strokeWidth="2.4" />
        <line x1="680" y1="148" x2="708" y2="168" stroke="#0f172a" strokeWidth="2.4" />
        {/* Double arrow for Darlington */}
        <polygon points="706,167 697,168 700,160" fill="#0f172a" />
        <polygon points="695,159 686,160 689,152" fill="#0f172a" />
        {/* Emitter E2 */}
        <line x1="708" y1="168" x2="708" y2="200" stroke="#059669" strokeWidth="2.4" />
        <circle cx="708" cy="200" r="4" fill="#ffffff" stroke="#059669" strokeWidth="2" />
        <text x="720" y="204" fill="#047857" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E2', 10.5)}
        </text>
        <text x="695" y="226" textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('βD ≈ β1·β2', 10.5)}
        </text>
        <text x="695" y="242" textAnchor="middle" fill="#64748b" fontSize="9.4" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('VBE(total) ≈ 1.4 V', 9.4)}
        </text>
      </svg>
    );
  }

  /* --------------------------------------------------------------------------
   * STAGE 3: COMPLETE PRACTICAL DARLINGTON CIRCUIT (WITH BIAS & COUPLING)
   * ------------------------------------------------------------------------*/
  if (stage === 3) {
    return (
      <svg
        viewBox="0 0 820 278"
        className="w-full h-auto block"
        role="img"
        aria-label="Stage 3: Complete practical Darlington emitter-follower amplifier with vi, Rsig, CC1, voltage divider R1 and R2, Q1 and Q2, RE, CC2, and load RL"
      >
        {/* Top +VCC Rail */}
        <line x1="210" y1="24" x2="544" y2="24" stroke="#b91c1c" strokeWidth="2.8" />
        <text x="556" y="29" fill="#b91c1c" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('VCC', 13)}
        </text>
        {/* Bottom GND Bus */}
        <line x1="36" y1="246" x2="778" y2="246" stroke="#334155" strokeWidth="2.6" />
        <GroundSymbol x={402} y={246} />
        <text x="784" y="250" fill="#334155" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">GND</text>

        {/* Highlight newly added bias/coupling/source/load groups */}
        <HighlightBox x={30} y={88} w={156} h={64} badge="NEW" />
        <HighlightBox x={196} y={40} w={54} h={198} badge="NEW" />
        <HighlightBox x={582} y={142} w={140} h={96} badge="NEW" />

        {/* Input Source vi -> Rsig -> CC1 -> B1 */}
        <circle cx="58" cy="122" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.3" />
        <text x="58" y="127" textAnchor="middle" fill="#4f46e5" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 12)}
        </text>
        <line x1="58" y1="138" x2="58" y2="246" stroke="#334155" strokeWidth="2" />
        <circle cx="58" cy="246" r="3.6" fill="#334155" />

        <line x1="74" y1="122" x2="90" y2="122" stroke="#4f46e5" strokeWidth="2.2" />
        <rect x="90" y="113" width="38" height="18" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="2" />
        <text x="109" y="106" textAnchor="middle" fill="#334155" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Rsig', 10.2)}
        </text>
        <line x1="128" y1="122" x2="152" y2="122" stroke="#4f46e5" strokeWidth="2.2" />
        <line x1="152" y1="108" x2="152" y2="136" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="163" y1="108" x2="163" y2="136" stroke="#0284c7" strokeWidth="3.2" />
        <text x="157.5" y="100" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1', 10.5)}
        </text>
        <line x1="163" y1="122" x2="352" y2="122" stroke="#4f46e5" strokeWidth="2.4" />

        {/* R1 / R2 Bias Divider */}
        <line x1="224" y1="24" x2="224" y2="54" stroke="#0f172a" strokeWidth="2" />
        <circle cx="224" cy="24" r="3.6" fill="#b91c1c" />
        <rect x="215" y="54" width="18" height="40" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="208" y="79" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R1', 11)}
        </text>
        <line x1="224" y1="94" x2="224" y2="156" stroke="#0f172a" strokeWidth="2" />
        <circle cx="224" cy="122" r="4" fill="#4f46e5" />
        <rect x="215" y="156" width="18" height="40" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="208" y="180" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2', 11)}
        </text>
        <line x1="224" y1="196" x2="224" y2="246" stroke="#0f172a" strokeWidth="2" />
        <circle cx="224" cy="246" r="3.6" fill="#334155" />

        {/* Shared Collectors */}
        <line x1="392" y1="24" x2="392" y2="106" stroke="#b91c1c" strokeWidth="2.3" />
        <circle cx="392" cy="24" r="3.6" fill="#b91c1c" />
        <line x1="510" y1="24" x2="510" y2="140" stroke="#b91c1c" strokeWidth="2.3" />
        <circle cx="510" cy="24" r="3.6" fill="#b91c1c" />
        <text x="451" y="42" textAnchor="middle" fill="#b91c1c" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C1 = C2', 10.2)}
        </text>

        {/* Q1 & Q2 Core */}
        <text x="318" y="113" textAnchor="middle" fill="#312e81" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('B1', 10.2)}
        </text>
        <NpnBjt cx={376} cy={122} r={22} fill="#eef2ff" stroke="#4f46e5" barColor="#312e81" />
        <text x="352" y="96" textAnchor="end" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 11.5)}
        </text>

        <path d="M 392 138 L 392 156 L 472 156" fill="none" stroke="#d97706" strokeWidth="2.6" strokeLinejoin="round" />
        <text x="428" y="172" textAnchor="middle" fill="#b45309" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E1 = B2', 9.8)}
        </text>

        <NpnBjt cx={494} cy={156} r={22} fill="#ecfdf5" stroke="#059669" barColor="#065f46" />
        <text x="526" y="150" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 11.5)}
        </text>

        {/* E2 -> RE -> GND & CC2 -> RL -> vo */}
        <line x1="510" y1="172" x2="510" y2="196" stroke="#059669" strokeWidth="2.4" />
        <circle cx="510" cy="184" r="4" fill="#059669" />
        <text x="522" y="179" fill="#047857" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E2', 10)}
        </text>
        <rect x="501" y="196" width="18" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="493" y="216" textAnchor="end" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 11)}
        </text>
        <line x1="510" y1="228" x2="510" y2="246" stroke="#0f172a" strokeWidth="2" />
        <circle cx="510" cy="246" r="3.6" fill="#334155" />

        <line x1="510" y1="184" x2="602" y2="184" stroke="#059669" strokeWidth="2.4" />
        <line x1="602" y1="170" x2="602" y2="198" stroke="#0284c7" strokeWidth="3.2" />
        <line x1="613" y1="170" x2="613" y2="198" stroke="#0284c7" strokeWidth="3.2" />
        <text x="607.5" y="162" textAnchor="middle" fill="#0369a1" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2', 10.5)}
        </text>
        <line x1="613" y1="184" x2="740" y2="184" stroke="#059669" strokeWidth="2.4" />

        <circle cx="678" cy="184" r="4" fill="#059669" />
        <line x1="678" y1="184" x2="678" y2="196" stroke="#0f172a" strokeWidth="2" />
        <rect x="669" y="196" width="18" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="696" y="216" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 11)}
        </text>
        <line x1="678" y1="228" x2="678" y2="246" stroke="#0f172a" strokeWidth="2" />
        <circle cx="678" cy="246" r="3.6" fill="#334155" />

        <circle cx="746" cy="184" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
        <text x="758" y="189" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 13.5)}
        </text>
      </svg>
    );
  }

  /* --------------------------------------------------------------------------
   * STAGE 4: DC EQUIVALENT CIRCUIT (f = 0 Hz, CC1 & CC2 OPEN, DC CURRENTS ONLY)
   * ------------------------------------------------------------------------*/
  if (stage === 4) {
    return (
      <svg
        viewBox="0 0 820 286"
        className="w-full h-auto block"
        role="img"
        aria-label="Stage 4: DC equivalent circuit at f=0 Hz with CC1 and CC2 open circuits, disconnecting source and load, showing DC currents IB1, IC1, IE1, IB2, IC2, IE2 and drops VBE1, VBE2"
      >
        {/* Top banner */}
        <rect x="18" y="8" width="784" height="24" rx="5" fill="#fffbeb" stroke="#fcd34d" strokeWidth="1.4" />
        <text x="410" y="24" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          DC RULES (f = 0 Hz):   {renderSvgNotation('CC1 = OPEN', 11)}   |   {renderSvgNotation('CC2 = OPEN', 11)}   |   ALL SYMBOLS UPPERCASE (DC)
        </text>

        {/* +VCC & GND */}
        <line x1="210" y1="50" x2="544" y2="50" stroke="#b91c1c" strokeWidth="2.8" />
        <text x="556" y="55" fill="#b91c1c" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          +{renderSvgNotation('VCC', 13)}
        </text>
        <line x1="184" y1="254" x2="580" y2="254" stroke="#334155" strokeWidth="2.4" />
        <GroundSymbol x={386} y={254} />

        {/* Modified OPEN capacitor markers */}
        <HighlightBox x={118} y={108} w={74} h={52} badge="MOD" />
        <HighlightBox x={568} y={158} w={74} h={52} badge="MOD" />

        {/* Faded disconnected input branch */}
        <g opacity="0.45">
          <circle cx="52" cy="136" r="14" fill="#eef2ff" stroke="#64748b" strokeWidth="1.6" strokeDasharray="3 2" />
          <text x="52" y="140" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('vi', 10.5)}
          </text>
          <line x1="66" y1="136" x2="128" y2="136" stroke="#64748b" strokeWidth="1.6" strokeDasharray="4 3" />
          <text x="96" y="128" textAnchor="middle" fill="#64748b" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('Rsig', 9.2)}
          </text>
        </g>
        {/* CC1 OPEN switch symbol */}
        <circle cx="134" cy="136" r="3.6" fill="#ffffff" stroke="#dc2626" strokeWidth="2" />
        <line x1="136" y1="134" x2="164" y2="118" stroke="#dc2626" strokeWidth="2.2" />
        <circle cx="170" cy="136" r="3.6" fill="#ffffff" stroke="#dc2626" strokeWidth="2" />
        <text x="152" y="153" textAnchor="middle" fill="#dc2626" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1', 9.2)} OPEN
        </text>
        <line x1="174" y1="136" x2="224" y2="136" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 2" />

        {/* R1 / R2 Divider */}
        <line x1="224" y1="50" x2="224" y2="74" stroke="#0f172a" strokeWidth="2" />
        <circle cx="224" cy="50" r="3.6" fill="#b91c1c" />
        <rect x="215" y="74" width="18" height="38" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="208" y="98" textAnchor="end" fill="#0f172a" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R1', 10.8)}
        </text>
        <line x1="224" y1="112" x2="224" y2="166" stroke="#0f172a" strokeWidth="2" />
        <circle cx="224" cy="136" r="4.2" fill="#4f46e5" />
        <text x="224" y="160" textAnchor="start" fill="#312e81" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {' '}{renderSvgNotation('VB1', 9.8)}
        </text>
        <rect x="215" y="166" width="18" height="38" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="208" y="190" textAnchor="end" fill="#0f172a" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R2', 10.8)}
        </text>
        <line x1="224" y1="204" x2="224" y2="254" stroke="#0f172a" strokeWidth="2" />
        <circle cx="224" cy="254" r="3.6" fill="#334155" />

        {/* IB1 wire into Q1 */}
        <line x1="224" y1="136" x2="352" y2="136" stroke="#4f46e5" strokeWidth="2.5" />
        <text x="292" y="126" textAnchor="middle" fill="#4338ca" fontSize="10.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IB1', 10.4)} →
        </text>

        {/* Shared Collectors IC1, IC2 */}
        <line x1="392" y1="50" x2="392" y2="120" stroke="#b91c1c" strokeWidth="2.3" />
        <circle cx="392" cy="50" r="3.6" fill="#b91c1c" />
        <text x="385" y="84" textAnchor="end" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IC1', 10)} ↓
        </text>
        <line x1="510" y1="50" x2="510" y2="152" stroke="#b91c1c" strokeWidth="2.3" />
        <circle cx="510" cy="50" r="3.6" fill="#b91c1c" />
        <text x="518" y="84" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ↓ {renderSvgNotation('IC2', 10)}
        </text>

        {/* Q1 & Q2 */}
        <NpnBjt cx={376} cy={136} r={22} fill="#eef2ff" stroke="#4f46e5" barColor="#312e81" />
        <text x="352" y="110" textAnchor="end" fill="#312e81" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 11.5)}
        </text>
        <text x="320" y="162" textAnchor="end" fill="#92400e" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('VBE1 ≈ 0.7 V', 9.2)}
        </text>

        <path d="M 392 152 L 392 168 L 472 168" fill="none" stroke="#d97706" strokeWidth="2.6" strokeLinejoin="round" />
        <text x="430" y="183" textAnchor="middle" fill="#b45309" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IE1 = IB2', 9.6)}
        </text>

        <NpnBjt cx={494} cy={168} r={22} fill="#ecfdf5" stroke="#059669" barColor="#065f46" />
        <text x="525" y="156" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 11.5)}
        </text>
        <text x="456" y="202" textAnchor="end" fill="#92400e" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('VBE2 ≈ 0.7 V', 9.2)}
        </text>

        {/* E2 -> RE -> GND */}
        <line x1="510" y1="184" x2="510" y2="206" stroke="#059669" strokeWidth="2.4" />
        <circle cx="510" cy="188" r="4" fill="#059669" />
        <text x="498" y="228" textAnchor="end" fill="#0f172a" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 10.8)}
        </text>
        <text x="522" y="216" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ↓ {renderSvgNotation('IE2', 9.8)}
        </text>
        <rect x="501" y="206" width="18" height="32" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <line x1="510" y1="238" x2="510" y2="254" stroke="#0f172a" strokeWidth="2" />
        <circle cx="510" cy="254" r="3.6" fill="#334155" />

        {/* CC2 OPEN switch symbol + faded RL */}
        <line x1="510" y1="188" x2="582" y2="188" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="3 2" />
        <circle cx="586" cy="188" r="3.6" fill="#ffffff" stroke="#dc2626" strokeWidth="2" />
        <line x1="588" y1="186" x2="616" y2="170" stroke="#dc2626" strokeWidth="2.2" />
        <circle cx="622" cy="188" r="3.6" fill="#ffffff" stroke="#dc2626" strokeWidth="2" />
        <text x="604" y="205" textAnchor="middle" fill="#dc2626" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2', 9.2)} OPEN
        </text>
        <g opacity="0.45">
          <line x1="626" y1="188" x2="720" y2="188" stroke="#64748b" strokeWidth="1.6" strokeDasharray="4 3" />
          <line x1="690" y1="188" x2="690" y2="206" stroke="#64748b" strokeWidth="1.6" strokeDasharray="3 2" />
          <rect x="681" y="206" width="18" height="32" rx="3" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="708" y="226" fill="#64748b" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('RL', 10)}
          </text>
          <text x="728" y="192" fill="#64748b" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            0 DC
          </text>
        </g>

        {/* VE2 equation callout */}
        <rect x="26" y="206" width="154" height="36" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.2" />
        <text x="103" y="222" textAnchor="middle" fill="#312e81" fontSize="9" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('VE2 = VB1 − 1.4 V', 9)}
        </text>
        <text x="103" y="235" textAnchor="middle" fill="#4338ca" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('IE2 = VE2 / RE', 8.8)}
        </text>
      </svg>
    );
  }

  /* --------------------------------------------------------------------------
   * STAGE 5: MIDBAND AC EQUIVALENT CIRCUIT (SHORT CAPS, +VCC = 0 V, RB, R'E)
   * ------------------------------------------------------------------------*/
  if (stage === 5) {
    return (
      <svg
        viewBox="0 0 820 286"
        className="w-full h-auto block"
        role="img"
        aria-label="Stage 5: Midband AC equivalent circuit with CC1 and CC2 shorted, collectors C1 and C2 grounded to AC 0V, RB=R1||R2, and R'E=RE||RL carrying AC currents ib1, ic1, ie1, ib2, ic2, ie2"
      >
        <rect x="18" y="8" width="784" height="24" rx="5" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.4" />
        <text x="410" y="24" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          MIDBAND AC RULES:   {renderSvgNotation('CC1, CC2 = SHORT', 11)}   |   +{renderSvgNotation('VCC = 0 V', 11)}   |   ALL SYMBOLS lowercase (AC)
        </text>

        {/* Top AC Ground Rail */}
        <line x1="340" y1="58" x2="546" y2="58" stroke="#b91c1c" strokeWidth="2.6" />
        <TopAcGround x={443} y={58} />
        <text x="556" y="62" fill="#b91c1c" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C1 = C2 = AC GND (0 V)', 10.2)}
        </text>

        {/* Bottom AC Ground */}
        <line x1="36" y1="248" x2="778" y2="248" stroke="#334155" strokeWidth="2.6" />
        <GroundSymbol x={402} y={248} />
        <text x="780" y="264" textAnchor="end" fill="#475569" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          AC GROUND (0 V)
        </text>

        {/* Modified highlights */}
        <HighlightBox x={176} y={160} w={84} h={62} badge="MOD" />
        <HighlightBox x={582} y={182} w={132} h={60} badge="MOD" />

        {/* Input Source vi -> Rsig -> CC1 short -> B1 */}
        <circle cx="58" cy="134" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.3" />
        <text x="58" y="139" textAnchor="middle" fill="#4f46e5" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vi', 12)}
        </text>
        <line x1="58" y1="150" x2="58" y2="248" stroke="#334155" strokeWidth="2" />
        <circle cx="58" cy="248" r="3.6" fill="#334155" />
        <line x1="74" y1="134" x2="96" y2="134" stroke="#4f46e5" strokeWidth="2.4" />
        <rect x="96" y="125" width="38" height="18" rx="3" fill="#ffffff" stroke="#334155" strokeWidth="2" />
        <text x="115" y="117" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Rsig', 10)}
        </text>
        <line x1="134" y1="134" x2="352" y2="134" stroke="#4f46e5" strokeWidth="2.6" />
        <text x="172" y="124" textAnchor="middle" fill="#0369a1" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC1', 9.4)} SHORT
        </text>
        <text x="292" y="124" textAnchor="middle" fill="#4338ca" fontSize="10.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ib1', 10.4)} →
        </text>

        {/* RB = R1 || R2 */}
        <circle cx="218" cy="134" r="4" fill="#4f46e5" />
        <line x1="218" y1="134" x2="218" y2="168" stroke="#0f172a" strokeWidth="2" />
        <rect x="184" y="168" width="68" height="44" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="218" y="186" textAnchor="middle" fill="#0f172a" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RB =', 10.2)}
        </text>
        <text x="218" y="202" textAnchor="middle" fill="#0f172a" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('R1∥R2', 9.8)}
        </text>
        <line x1="218" y1="212" x2="218" y2="248" stroke="#0f172a" strokeWidth="2" />
        <circle cx="218" cy="248" r="3.6" fill="#334155" />

        {/* Collectors to AC GND */}
        <line x1="392" y1="58" x2="392" y2="118" stroke="#b91c1c" strokeWidth="2.3" />
        <circle cx="392" cy="58" r="3.6" fill="#b91c1c" />
        <text x="385" y="92" textAnchor="end" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ic1', 10)} ↓
        </text>
        <line x1="510" y1="58" x2="510" y2="152" stroke="#b91c1c" strokeWidth="2.3" />
        <circle cx="510" cy="58" r="3.6" fill="#b91c1c" />
        <text x="518" y="92" fill="#b91c1c" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ↓ {renderSvgNotation('ic2', 10)}
        </text>

        {/* Q1 & Q2 */}
        <NpnBjt cx={376} cy={134} r={22} fill="#eef2ff" stroke="#4f46e5" barColor="#312e81" />
        <text x="348" y="106" textAnchor="end" fill="#312e81" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 11.2)} (CC)
        </text>

        <path d="M 392 150 L 392 168 L 472 168" fill="none" stroke="#d97706" strokeWidth="2.6" strokeLinejoin="round" />
        <text x="428" y="182" textAnchor="middle" fill="#b45309" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ie1 = ib2', 9.6)}
        </text>

        <NpnBjt cx={494} cy={168} r={22} fill="#ecfdf5" stroke="#059669" barColor="#065f46" />
        <text x="526" y="152" fill="#065f46" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 11.2)} (CC)
        </text>

        {/* E2 -> CC2 SHORT -> RE || RL -> vo */}
        <line x1="510" y1="184" x2="510" y2="196" stroke="#059669" strokeWidth="2.4" />
        <line x1="510" y1="196" x2="740" y2="196" stroke="#059669" strokeWidth="2.5" />
        <circle cx="510" cy="196" r="4" fill="#059669" />
        <text x="556" y="188" textAnchor="middle" fill="#0369a1" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('CC2', 9.4)} SHORT
        </text>
        <text x="518" y="210" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ie2', 9.8)} →
        </text>

        <circle cx="614" cy="196" r="3.8" fill="#059669" />
        <line x1="614" y1="196" x2="614" y2="206" stroke="#0f172a" strokeWidth="2" />
        <rect x="605" y="206" width="18" height="28" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="598" y="224" textAnchor="end" fill="#0f172a" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE', 10.2)}
        </text>
        <line x1="614" y1="234" x2="614" y2="248" stroke="#0f172a" strokeWidth="2" />
        <circle cx="614" cy="248" r="3.4" fill="#334155" />

        <circle cx="678" cy="196" r="3.8" fill="#059669" />
        <line x1="678" y1="196" x2="678" y2="206" stroke="#0f172a" strokeWidth="2" />
        <rect x="669" y="206" width="18" height="28" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        <text x="694" y="224" fill="#0f172a" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RL', 10.2)}
        </text>
        <line x1="678" y1="234" x2="678" y2="248" stroke="#0f172a" strokeWidth="2" />
        <circle cx="678" cy="248" r="3.4" fill="#334155" />

        <text x="646" y="177" textAnchor="middle" fill="#92400e" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'E = RE∥RL", 9.4)}
        </text>

        <circle cx="746" cy="196" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
        <text x="758" y="201" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 13.5)}
        </text>
      </svg>
    );
  }

  /* --------------------------------------------------------------------------
   * STAGE 6: SMALL-SIGNAL EQUIVALENT CIRCUIT (UNFOLDED TWO-STAGE T-MODEL)
   * ------------------------------------------------------------------------*/
  if (stage === 6) {
    return (
      <svg
        viewBox="0 0 820 318"
        className="w-full h-auto block"
        role="img"
        aria-label="Stage 6: Small-signal T-model equivalent circuit of Q1 and Q2 unfolded left to right with beta1 ib1 and beta2 ib2 joining at base nodes before re1 and re2, showing Rib2, Rib1, and reflection arcs"
      >
        <rect x="18" y="8" width="784" height="28" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.4" />
        <text x="410" y="26" textAnchor="middle" fill="#312e81" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          EACH BJT → T-MODEL:   {renderSvgNotation('β·ib', 10.8)} enters at base node B, so {renderSvgNotation('re', 10.8)} carries {renderSvgNotation('ie = (β+1)ib', 10.8)}  (same nodes unfolded left → right)
        </text>

        {/* Stage dashed boxes */}
        <rect x="142" y="48" width="222" height="156" rx="10" fill="#eef2ff" fillOpacity="0.42" stroke="#818cf8" strokeWidth="1.5" strokeDasharray="5 3" />
        <text x="253" y="64" textAnchor="middle" fill="#312e81" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q1', 10)} T-MODEL  ({renderSvgNotation('rπ1 = (β1+1)re1', 9.2)})
        </text>

        <rect x="396" y="48" width="222" height="156" rx="10" fill="#fffbeb" fillOpacity="0.52" stroke="#d97706" strokeWidth="1.5" strokeDasharray="5 3" />
        <text x="507" y="64" textAnchor="middle" fill="#92400e" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Q2', 10)} T-MODEL  ({renderSvgNotation('rπ2 = (β2+1)re2', 9.2)})
        </text>

        {/* Shared Collector AC GND Rail */}
        <line x1="186" y1="84" x2="594" y2="84" stroke="#b91c1c" strokeWidth="2.2" />
        <TopAcGround x={380} y={84} />
        <text x="602" y="88" fill="#b91c1c" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('C1 = C2 = 0 V', 9.8)}
        </text>

        {/* Input node B1 */}
        <circle cx="44" cy="158" r="5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.4" />
        <text x="44" y="143" textAnchor="middle" fill="#312e81" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('B1', 11.2)}
        </text>
        <text x="44" y="177" textAnchor="middle" fill="#4338ca" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ({renderSvgNotation('vi', 9.8)})
        </text>
        <line x1="49" y1="158" x2="186" y2="158" stroke="#4f46e5" strokeWidth="2.6" />
        <text x="114" y="149" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ib1', 10)} →
        </text>

        {/* Dashed RB set aside */}
        <circle cx="82" cy="158" r="3" fill="#94a3b8" />
        <line x1="82" y1="161" x2="82" y2="184" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
        <rect x="64" y="184" width="36" height="19" rx="3" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="3 2" />
        <text x="82" y="197" textAnchor="middle" fill="#64748b" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RB', 8.8)}
        </text>
        <text x="82" y="213" textAnchor="middle" fill="#64748b" fontSize="7.6" fontFamily="IBM Plex Mono, monospace">
          (outside)
        </text>

        {/* Rib1 look-in arrow */}
        <line x1="112" y1="180" x2="130" y2="180" stroke="#4f46e5" strokeWidth="2" />
        <polygon points="128,176 128,184 136,180" fill="#4f46e5" />
        <text x="122" y="196" textAnchor="middle" fill="#312e81" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Rib1', 9.4)}
        </text>

        {/* Q1 Base junction + β1*ib1 + re1 */}
        <circle cx="186" cy="158" r="4.2" fill="#4f46e5" />
        <line x1="186" y1="84" x2="186" y2="99" stroke="#b91c1c" strokeWidth="2" />
        <circle cx="186" cy="84" r="3.5" fill="#b91c1c" />
        <polygon points="186,99 204,119 186,139 168,119" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.1" />
        <line x1="186" y1="108" x2="186" y2="128" stroke="#4f46e5" strokeWidth="1.9" />
        <polygon points="186,133 181,126 191,126" fill="#4f46e5" />
        <line x1="186" y1="139" x2="186" y2="158" stroke="#4f46e5" strokeWidth="2.1" />
        <text x="210" y="122" fill="#4338ca" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ic1 = β1·ib1', 9.8)}
        </text>

        <text x="218" y="149" textAnchor="middle" fill="#3730a3" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ie1', 9.5)} →
        </text>
        <rect x="250" y="147" width="52" height="22" rx="3" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.1" />
        <text x="276" y="162" textAnchor="middle" fill="#3730a3" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('re1', 11)}
        </text>
        <text x="276" y="185" textAnchor="middle" fill="#4338ca" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ie1 = (β1+1)ib1', 8.8)}
        </text>
        <line x1="302" y1="158" x2="444" y2="158" stroke="#d97706" strokeWidth="2.6" />

        {/* Center node E1 = B2 + Rib2 arrow */}
        <circle cx="380" cy="158" r="4.4" fill="#d97706" />
        <text x="380" y="142" textAnchor="middle" fill="#92400e" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E1 = B2', 9.6)}
        </text>
        <text x="380" y="176" textAnchor="middle" fill="#b45309" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ie1 = ib2', 9.2)}
        </text>
        <line x1="366" y1="188" x2="390" y2="188" stroke="#d97706" strokeWidth="2" />
        <polygon points="388,184 388,192 396,188" fill="#d97706" />
        <text x="380" y="203" textAnchor="middle" fill="#92400e" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('Rib2', 9.2)}
        </text>

        {/* Q2 Base junction + β2*ib2 + re2 */}
        <circle cx="444" cy="158" r="4.2" fill="#059669" />
        <line x1="444" y1="84" x2="444" y2="99" stroke="#b91c1c" strokeWidth="2" />
        <circle cx="444" cy="84" r="3.5" fill="#b91c1c" />
        <polygon points="444,99 462,119 444,139 426,119" fill="#ffffff" stroke="#059669" strokeWidth="2.1" />
        <line x1="444" y1="108" x2="444" y2="128" stroke="#059669" strokeWidth="1.9" />
        <polygon points="444,133 439,126 449,126" fill="#059669" />
        <line x1="444" y1="139" x2="444" y2="158" stroke="#059669" strokeWidth="2.1" />
        <text x="468" y="122" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ic2 = β2·ib2', 9.8)}
        </text>

        <text x="476" y="149" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ie2', 9.5)} →
        </text>
        <rect x="508" y="147" width="52" height="22" rx="3" fill="#ffffff" stroke="#d97706" strokeWidth="2.1" />
        <text x="534" y="162" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('re2', 11)}
        </text>
        <text x="534" y="185" textAnchor="middle" fill="#92400e" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('ie2 = (β2+1)ib2', 8.8)}
        </text>
        <line x1="560" y1="158" x2="744" y2="158" stroke="#059669" strokeWidth="2.6" />

        {/* Output Load R'E & Ground */}
        <circle cx="678" cy="158" r="4.2" fill="#059669" />
        <text x="678" y="142" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('E2 (ie2)', 10)}
        </text>
        <line x1="678" y1="158" x2="678" y2="170" stroke="#0f172a" strokeWidth="2" />
        <rect x="646" y="170" width="64" height="34" rx="4" fill="#ecfdf5" stroke="#059669" strokeWidth="2.1" />
        <text x="678" y="184" textAnchor="middle" fill="#065f46" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation("R'E =", 9.8)}
        </text>
        <text x="678" y="197" textAnchor="middle" fill="#047857" fontSize="9.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('RE∥RL', 9.3)}
        </text>
        <GroundSymbol x={678} y={204} />

        {/* vo Terminal */}
        <circle cx="749" cy="158" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
        <text x="762" y="163" fill="#047857" fontSize="13.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {renderSvgNotation('vo', 13.5)}
        </text>

        {/* Reflection Arcs */}
        <path d="M 642 194 C 584 256, 446 256, 392 214" fill="none" stroke="#059669" strokeWidth="2.3" />
        <polygon points="397,211 388,210 391,219" fill="#059669" />
        <rect x="414" y="228" width="198" height="22" rx="5" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.4" />
        <text x="513" y="243" textAnchor="middle" fill="#065f46" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ×({renderSvgNotation('β2+1', 9.4)}) → {renderSvgNotation("Rib2 = (β2+1)(re2+R'E)", 9.2)}
        </text>

        <path d="M 366 214 C 314 256, 192 256, 138 206" fill="none" stroke="#4f46e5" strokeWidth="2.3" />
        <polygon points="144,203 134,202 137,211" fill="#4f46e5" />
        <rect x="152" y="228" width="200" height="22" rx="5" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.4" />
        <text x="252" y="243" textAnchor="middle" fill="#312e81" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          ×({renderSvgNotation('β1+1', 9.4)}) → {renderSvgNotation("Rib1 ≈ β1·β2·R'E", 9.4)}
        </text>

        {/* Bottom reverse reflection bar */}
        <rect x="18" y="274" width="784" height="30" rx="6" fill="#0f172a" />
        <text x="410" y="293" textAnchor="middle" fill="#f8fafc" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          REVERSE DIRECTION ({renderSvgNotation('Ro', 11.2)}):  {renderSvgNotation("R'B = Rsig∥RB", 11.2)} divides twice → {renderSvgNotation("Ro ≈ 2·re2 + Rsig/(β1·β2)", 11.2)}
        </text>
      </svg>
    );
  }

  /* --------------------------------------------------------------------------
   * STAGE 7: FINAL SIMPLIFIED COMPOSITE SUPER-BJT EQUIVALENT CIRCUIT
   * ------------------------------------------------------------------------*/
  return (
    <svg
      viewBox="0 0 820 288"
      className="w-full h-auto block"
      role="img"
      aria-label="Stage 7: Final simplified composite Super-BJT AC equivalent circuit with RB re-attached at B1, composite resistance rpiD, controlled source betaD ib1, load R'E, Ri, Ro, and vo"
    >
      <rect x="18" y="8" width="784" height="24" rx="5" fill="#fffbeb" stroke="#fcd34d" strokeWidth="1.4" />
      <text x="410" y="24" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        FINAL SUPER-BJT (HYBRID-π):   {renderSvgNotation('βD ≈ β1·β2', 11)}   ·   {renderSvgNotation('rπD ≈ 2β1β2re2', 11)}   ·   {renderSvgNotation('RB', 11)} re-attached at {renderSvgNotation('B1', 11)}
      </text>

      {/* Bottom AC Ground Bus */}
      <line x1="36" y1="226" x2="782" y2="226" stroke="#334155" strokeWidth="2.6" />
      <GroundSymbol x={68} y={226} />
      <text x="778" y="241" textAnchor="end" fill="#475569" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        AC GROUND (0 V)
      </text>

      {/* Highlight merged Super-BJT & re-attached RB */}
      <HighlightBox x={112} y={146} w={84} h={58} badge="MOD" />

      {/* Input Port vi -> RB -> B1 */}
      <circle cx="68" cy="128" r="16" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.3" />
      <text x="68" y="133" textAnchor="middle" fill="#4f46e5" fontSize="12.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vi', 12.5)}
      </text>
      <line x1="68" y1="144" x2="68" y2="226" stroke="#334155" strokeWidth="2.1" />
      <circle cx="68" cy="226" r="3.6" fill="#334155" />

      <line x1="84" y1="128" x2="294" y2="128" stroke="#4f46e5" strokeWidth="2.6" />
      <text x="228" y="118" textAnchor="middle" fill="#4338ca" fontSize="10.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ib1', 10.4)} →
      </text>

      {/* Ri look-in arrow */}
      <line x1="100" y1="98" x2="124" y2="98" stroke="#4f46e5" strokeWidth="2" />
      <polygon points="122,94 122,102 130,98" fill="#4f46e5" />
      <text x="114" y="88" textAnchor="middle" fill="#312e81" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ri', 10)}
      </text>

      {/* RB = R1 || R2 */}
      <circle cx="154" cy="128" r="4" fill="#4f46e5" />
      <line x1="154" y1="128" x2="154" y2="156" stroke="#0f172a" strokeWidth="2" />
      <rect x="122" y="156" width="64" height="38" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
      <text x="154" y="172" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RB =', 10)}
      </text>
      <text x="154" y="186" textAnchor="middle" fill="#0f172a" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('R1∥R2', 9.6)}
      </text>
      <line x1="154" y1="194" x2="154" y2="226" stroke="#0f172a" strokeWidth="2" />
      <circle cx="154" cy="226" r="3.6" fill="#334155" />

      {/* Dashed Composite Super-BJT Box */}
      <rect x="274" y="46" width="286" height="162" rx="12" fill="#fffbeb" fillOpacity="0.62" stroke="#d97706" strokeWidth="2.2" strokeDasharray="6 4" />
      <rect x="524" y="38" width="32" height="14" rx="3" fill="#d97706" />
      <text x="540" y="48" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
        MOD
      </text>
      <text x="410" y="64" textAnchor="middle" fill="#92400e" fontSize="10.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        EQUIVALENT SUPER-BJT ({renderSvgNotation('βD = β1·β2+β1+β2', 10.2)})
      </text>

      {/* Top Collector Terminal C = AC GND */}
      <line x1="472" y1="80" x2="472" y2="96" stroke="#b91c1c" strokeWidth="2.2" />
      <line x1="454" y1="80" x2="490" y2="80" stroke="#b91c1c" strokeWidth="2.2" />
      <circle cx="472" cy="80" r="3.4" fill="#b91c1c" />
      <text x="496" y="84" fill="#b91c1c" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('C (0 V)', 9.4)}
      </text>

      <circle cx="274" cy="128" r="4" fill="#4f46e5" />
      <text x="284" y="119" fill="#312e81" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('B1', 9.6)}
      </text>

      {/* rπD */}
      <rect x="294" y="116" width="98" height="24" rx="4" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
      <text x="343" y="132" textAnchor="middle" fill="#4338ca" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('rπD ≈ 2β1β2re2', 9.4)}
      </text>
      <text x="343" y="151" textAnchor="middle" fill="#64748b" fontSize="7.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("= Rib1 (R'E = 0)", 7.8)}
      </text>
      <polyline points="392,128 416,128 416,156" fill="none" stroke="#d97706" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="416" cy="156" r="4" fill="#d97706" />

      {/* Single Dependent Source βD * ib1 */}
      <polygon points="472,96 492,118 472,140 452,118" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
      <line x1="472" y1="106" x2="472" y2="128" stroke="#059669" strokeWidth="2" />
      <polygon points="472,133 467,125 477,125" fill="#059669" />
      <text x="446" y="112" textAnchor="end" fill="#065f46" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('βD·ib1', 9.5)}
      </text>
      <line x1="472" y1="140" x2="472" y2="156" stroke="#059669" strokeWidth="2.4" />

      {/* Summary inside Super-BJT */}
      <rect x="292" y="164" width="250" height="36" rx="6" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.4" />
      <text x="417" y="179" textAnchor="middle" fill="#312e81" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("Ri = RB ∥ Rib1  (Rib1 ≈ β1·β2·R'E)", 9.2)}
      </text>
      <text x="417" y="194" textAnchor="middle" fill="#065f46" fontSize="9.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ro ≈ RE ∥ [2·re2 + Rsig/(β1·β2)]', 9.2)}
      </text>

      {/* Output Node E2 -> R'E & vo */}
      <line x1="416" y1="156" x2="736" y2="156" stroke="#059669" strokeWidth="2.6" />
      <circle cx="472" cy="156" r="4" fill="#059669" />
      <circle cx="560" cy="156" r="4" fill="#059669" />
      <text x="568" y="148" fill="#047857" fontSize="9.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('E2', 9.8)}
      </text>
      <text x="642" y="146" textAnchor="middle" fill="#047857" fontSize="9.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('ie2 = (βD+1)·ib1', 9.6)}
      </text>

      <circle cx="642" cy="156" r="4" fill="#059669" />
      <line x1="642" y1="156" x2="642" y2="170" stroke="#0f172a" strokeWidth="2" />
      <rect x="610" y="170" width="64" height="36" rx="4" fill="#ecfdf5" stroke="#059669" strokeWidth="2.1" />
      <text x="642" y="185" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation("R'E =", 10)}
      </text>
      <text x="642" y="199" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('RE∥RL', 9.5)}
      </text>
      <line x1="642" y1="206" x2="642" y2="226" stroke="#0f172a" strokeWidth="2" />
      <circle cx="642" cy="226" r="3.6" fill="#334155" />

      {/* Ro look-back arrow */}
      <line x1="712" y1="186" x2="686" y2="186" stroke="#059669" strokeWidth="2" />
      <polygon points="689,181 689,191 680,186" fill="#059669" />
      <text x="717" y="190" fill="#065f46" fontSize="10.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('Ro', 10.2)}
      </text>

      <circle cx="742" cy="156" r="5" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
      <text x="754" y="161" fill="#047857" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('vo', 14)}
      </text>
      <text x="754" y="176" fill="#065f46" fontSize="9.4" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('≈ vi (0°)', 9.4)}
      </text>

      <rect x="18" y="250" width="784" height="28" rx="6" fill="#0f172a" />
      <text x="410" y="268" textAnchor="middle" fill="#f8fafc" fontSize="11.2" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        SUMMARY:   High {renderSvgNotation('βD ≈ β1·β2', 11.2)}   +   High {renderSvgNotation('Ri = RB∥Rib1', 11.2)}   +   Low {renderSvgNotation('Ro', 11.2)}   +   {renderSvgNotation('Av = vo/vi ≈ +1 (0°)', 11.2)}
      </text>
    </svg>
  );
};
