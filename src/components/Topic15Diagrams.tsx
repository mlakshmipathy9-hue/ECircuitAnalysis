import React, { useState } from 'react';
import { Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { renderSvgNotation } from './MathFormula';
import {
  AcWavePlotData,
  CircuitConfig,
  DcSolution,
  DiagramKind,
  LoadLinePlotData,
  fmtOhm,
  fmtV,
  parallel,
} from '../data/topic15Engine';

// ============================================================================
// SHARED SVG HELPER PRIMITIVES (STANDARD IEEE TEXTBOOK SYMBOLS)
// ============================================================================

const ResistorV: React.FC<{
  x: number;
  y1: number;
  y2: number;
  stroke?: string;
}> = ({ x, y1, y2, stroke = '#1e293b' }) => {
  const mid = (y1 + y2) / 2;
  const h = 34;
  const top = mid - h / 2;
  const bot = mid + h / 2;
  const step = h / 6;
  const pts = [
    `${x},${top}`,
    `${x - 6},${top + step * 0.5}`,
    `${x + 6},${top + step * 1.5}`,
    `${x - 6},${top + step * 2.5}`,
    `${x + 6},${top + step * 3.5}`,
    `${x - 6},${top + step * 4.5}`,
    `${x + 6},${top + step * 5.5}`,
    `${x},${bot}`,
  ].join(' ');
  return (
    <g>
      <line x1={x} y1={y1} x2={x} y2={top} stroke={stroke} strokeWidth={1.8} />
      <polyline
        points={pts}
        fill="none"
        stroke={stroke}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <line x1={x} y1={bot} x2={x} y2={y2} stroke={stroke} strokeWidth={1.8} />
    </g>
  );
};

const ResistorH: React.FC<{
  x1: number;
  x2: number;
  y: number;
  stroke?: string;
}> = ({ x1, x2, y, stroke = '#1e293b' }) => {
  const mid = (x1 + x2) / 2;
  const w = 34;
  const left = mid - w / 2;
  const right = mid + w / 2;
  const step = w / 6;
  const pts = [
    `${left},${y}`,
    `${left + step * 0.5},${y - 6}`,
    `${left + step * 1.5},${y + 6}`,
    `${left + step * 2.5},${y - 6}`,
    `${left + step * 3.5},${y + 6}`,
    `${left + step * 4.5},${y - 6}`,
    `${left + step * 5.5},${y + 6}`,
    `${right},${y}`,
  ].join(' ');
  return (
    <g>
      <line x1={x1} y1={y} x2={left} y2={y} stroke={stroke} strokeWidth={1.8} />
      <polyline
        points={pts}
        fill="none"
        stroke={stroke}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <line x1={right} y1={y} x2={x2} y2={y} stroke={stroke} strokeWidth={1.8} />
    </g>
  );
};

const GroundSymbol: React.FC<{ x: number; y: number; stroke?: string }> = ({
  x,
  y,
  stroke = '#1e293b',
}) => (
  <g>
    <line x1={x} y1={y} x2={x} y2={y + 8} stroke={stroke} strokeWidth={1.8} />
    <line x1={x - 11} y1={y + 8} x2={x + 11} y2={y + 8} stroke={stroke} strokeWidth={1.8} />
    <line x1={x - 7} y1={y + 13} x2={x + 7} y2={y + 13} stroke={stroke} strokeWidth={1.6} />
    <line x1={x - 3} y1={y + 18} x2={x + 3} y2={y + 18} stroke={stroke} strokeWidth={1.5} />
  </g>
);

const CapacitorH: React.FC<{ x: number; y: number; stroke?: string }> = ({
  x,
  y,
  stroke = '#1e3a5f',
}) => (
  <g>
    <line x1={x - 4} y1={y - 12} x2={x - 4} y2={y + 12} stroke={stroke} strokeWidth={2.2} />
    <line x1={x + 4} y1={y - 12} x2={x + 4} y2={y + 12} stroke={stroke} strokeWidth={2.2} />
  </g>
);

const CapacitorV: React.FC<{ x: number; y: number; stroke?: string }> = ({
  x,
  y,
  stroke = '#1e3a5f',
}) => (
  <g>
    <line x1={x - 11} y1={y - 4} x2={x + 11} y2={y - 4} stroke={stroke} strokeWidth={2.2} />
    <line x1={x - 11} y1={y + 4} x2={x + 11} y2={y + 4} stroke={stroke} strokeWidth={2.2} />
  </g>
);

const NpnBjtSymbol: React.FC<{
  bx: number;
  by: number;
  cx: number;
  cyTop: number;
  cyBot: number;
}> = ({ bx, by, cx, cyTop, cyBot }) => (
  <g>
    <circle cx={bx + 15} cy={by} r={24} fill="#f8fafc" stroke="#94a3b8" strokeWidth={1.2} />
    {/* Base bar */}
    <line x1={bx + 6} y1={by - 15} x2={bx + 6} y2={by + 15} stroke="#0f172a" strokeWidth={3} />
    {/* Base lead */}
    <line x1={bx - 8} y1={by} x2={bx + 6} y2={by} stroke="#0f172a" strokeWidth={1.8} />
    {/* Collector slanted + vertical */}
    <line x1={bx + 6} y1={by - 8} x2={cx} y2={by - 20} stroke="#0f172a" strokeWidth={1.8} />
    <line x1={cx} y1={by - 20} x2={cx} y2={cyTop} stroke="#0f172a" strokeWidth={1.8} />
    {/* Emitter slanted + arrow outward + vertical */}
    <line x1={bx + 6} y1={by + 8} x2={cx} y2={by + 20} stroke="#0f172a" strokeWidth={1.8} />
    <polygon
      points={`${cx - 2},${by + 19} ${cx - 12},${by + 19} ${cx - 8},${by + 11}`}
      fill="#0f172a"
    />
    <line x1={cx} y1={by + 20} x2={cx} y2={cyBot} stroke="#0f172a" strokeWidth={1.8} />
  </g>
);

// ============================================================================
// 1. LEVEL 1 SIMPLE DC VOLTAGE-DIVIDER BJT CIRCUIT
// ============================================================================

export const SimpleBjtDcSvg: React.FC<{ circuit: CircuitConfig }> = ({ circuit }) => {
  const ann = circuit.annotations ?? {};
  return (
    <svg
      viewBox="0 0 560 320"
      className="w-full max-w-xl mx-auto h-auto block"
      role="img"
      aria-label="Voltage-divider biased common-emitter NPN BJT DC circuit"
    >
      {/* +VCC Rail */}
      <line x1={150} y1={34} x2={340} y2={34} stroke="#102a4c" strokeWidth={2.2} />
      <circle cx={245} cy={34} r={3.5} fill="#102a4c" />
      <text
        x={245}
        y={22}
        textAnchor="middle"
        fill="#102a4c"
        fontSize={12.5}
        fontWeight={700}
        fontFamily="IBM Plex Mono, monospace"
      >
        +{renderSvgNotation('VCC', 12.5)} = {fmtV(circuit.vcc, circuit.vcc % 1 === 0 ? 0 : 1)}
      </text>

      {/* Left Divider Branch: R1 and R2 */}
      <circle cx={150} cy={34} r={3} fill="#1e293b" />
      <ResistorV x={150} y1={34} y2={156} />
      <text x={134} y={92} textAnchor="end" fill="#0f172a" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation('R1', 11.5)}
      </text>
      {circuit.r1 !== undefined && (
        <text
          x={134}
          y={107}
          textAnchor="end"
          fill="#475569"
          fontSize={10.5}
          fontFamily="IBM Plex Mono, monospace"
        >
          {fmtOhm(circuit.r1)}
        </text>
      )}

      {/* Node B */}
      <circle cx={150} cy={156} r={3.5} fill="#1e3a5f" />
      <line x1={150} y1={156} x2={288} y2={156} stroke="#1e293b" strokeWidth={1.8} />
      <text x={215} y={147} textAnchor="middle" fill="#1e3a5f" fontSize={11} fontWeight={700}>
        {ann.vb ? ann.vb : renderSvgNotation('VB', 11)}
      </text>
      {ann.ib && (
        <text
          x={242}
          y={172}
          textAnchor="middle"
          fill="#475569"
          fontSize={10}
          fontFamily="IBM Plex Mono, monospace"
        >
          {ann.ib} →
        </text>
      )}

      <ResistorV x={150} y1={156} y2={278} />
      <text x={134} y={214} textAnchor="end" fill="#0f172a" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation('R2', 11.5)}
      </text>
      {circuit.r2 !== undefined && (
        <text
          x={134}
          y={229}
          textAnchor="end"
          fill="#475569"
          fontSize={10.5}
          fontFamily="IBM Plex Mono, monospace"
        >
          {fmtOhm(circuit.r2)}
        </text>
      )}
      <GroundSymbol x={150} y={278} />

      {/* Collector Branch: RC */}
      <circle cx={340} cy={34} r={3} fill="#1e293b" />
      <ResistorV x={340} y1={34} y2={122} />
      <text x={356} y={76} fill="#0f172a" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation('RC', 11.5)}
      </text>
      {circuit.rc !== undefined && (
        <text
          x={356}
          y={91}
          fill="#475569"
          fontSize={10.5}
          fontFamily="IBM Plex Mono, monospace"
        >
          {fmtOhm(circuit.rc)}
        </text>
      )}

      {/* Node C */}
      <circle cx={340} cy={122} r={3.5} fill="#1e3a5f" />
      <text x={356} y={126} fill="#1e3a5f" fontSize={11} fontWeight={700}>
        C {ann.vc ? `(${ann.vc})` : ''}
      </text>
      {ann.ic && (
        <text
          x={356}
          y={110}
          fill="#475569"
          fontSize={10}
          fontFamily="IBM Plex Mono, monospace"
        >
          ↓ {ann.ic}
        </text>
      )}

      {/* Transistor Q1 */}
      <NpnBjtSymbol bx={296} by={156} cx={340} cyTop={122} cyBot={192} />
      <text x={282} y={134} textAnchor="end" fill="#334155" fontSize={10.5} fontWeight={700}>
        B
      </text>
      <text x={378} y={160} fill="#334155" fontSize={10.5} fontWeight={600}>
        NPN BJT
      </text>
      {circuit.beta !== undefined && (
        <text
          x={378}
          y={175}
          fill="#475569"
          fontSize={10}
          fontFamily="IBM Plex Mono, monospace"
        >
          β = {circuit.beta}
        </text>
      )}
      {ann.vce && (
        <text
          x={378}
          y={190}
          fill="#102a4c"
          fontSize={10.5}
          fontWeight={700}
          fontFamily="IBM Plex Mono, monospace"
        >
          {ann.vce}
        </text>
      )}

      {/* Node E & Emitter Resistor RE */}
      <circle cx={340} cy={192} r={3.5} fill="#1e3a5f" />
      <text x={356} y={197} fill="#1e3a5f" fontSize={11} fontWeight={700}>
        E {ann.ve ? `(${ann.ve})` : ''}
      </text>
      <ResistorV x={340} y1={192} y2={278} />
      <text x={356} y={232} fill="#0f172a" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation('RE', 11.5)}
      </text>
      {circuit.re !== undefined && (
        <text
          x={356}
          y={247}
          fill="#475569"
          fontSize={10.5}
          fontFamily="IBM Plex Mono, monospace"
        >
          {fmtOhm(circuit.re)}
        </text>
      )}
      {ann.ie && (
        <text
          x={356}
          y={263}
          fill="#475569"
          fontSize={10}
          fontFamily="IBM Plex Mono, monospace"
        >
          ↓ {ann.ie}
        </text>
      )}
      <GroundSymbol x={340} y={278} />

      {/* Ground bus */}
      <line x1={150} y1={278} x2={340} y2={278} stroke="#1e293b" strokeWidth={1.6} />
    </svg>
  );
};

// ============================================================================
// 2. COMPLETE SINGLE-STAGE RC-COUPLED CE BJT AMPLIFIER CIRCUIT
// ============================================================================

export const RcCoupledFullCircuitSvg: React.FC<{ circuit: CircuitConfig }> = ({
  circuit,
}) => {
  const hasCe = circuit.hasCeBypass !== false;
  const isSplitRe =
    circuit.re1 !== undefined && circuit.re2 !== undefined && circuit.re1 > 0 && circuit.re2 > 0;
  const hasRsig = (circuit.rsig ?? 0) > 0;
  const hasRl = circuit.rl !== undefined && Number.isFinite(circuit.rl);

  return (
    <svg
      viewBox="0 0 760 360"
      className="w-full max-w-3xl mx-auto h-auto block"
      role="img"
      aria-label="Single-stage voltage-divider biased common-emitter RC-coupled BJT amplifier circuit"
    >
      {/* +VCC Top Rail */}
      <line x1={260} y1={32} x2={440} y2={32} stroke="#102a4c" strokeWidth={2.4} />
      <circle cx={350} cy={32} r={3.5} fill="#102a4c" />
      <text
        x={350}
        y={20}
        textAnchor="middle"
        fill="#102a4c"
        fontSize={12.5}
        fontWeight={700}
        fontFamily="IBM Plex Mono, monospace"
      >
        +{renderSvgNotation('VCC', 12.5)} = {fmtV(circuit.vcc, circuit.vcc % 1 === 0 ? 0 : 1)}
      </text>

      {/* Input Signal Source vs + optional Rsig */}
      <circle cx={58} cy={222} r={16} fill="#ffffff" stroke="#1e3a5f" strokeWidth={1.8} />
      <path
        d="M 48 222 Q 53 213 58 222 T 68 222"
        fill="none"
        stroke="#1e3a5f"
        strokeWidth={1.6}
      />
      <text x={36} y={226} textAnchor="end" fill="#1e3a5f" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation(hasRsig ? 'vs' : 'vi', 11.5)}
      </text>
      <line x1={58} y1={238} x2={58} y2={316} stroke="#1e293b" strokeWidth={1.8} />
      <line x1={58} y1={206} x2={58} y2={166} stroke="#1e293b" strokeWidth={1.8} />

      {hasRsig ? (
        <>
          <ResistorH x1={58} x2={132} y={166} />
          <text x={95} y={152} textAnchor="middle" fill="#0f172a" fontSize={10.5} fontWeight={700}>
            {renderSvgNotation('Rsig', 10.5)}
          </text>
          <text
            x={95}
            y={184}
            textAnchor="middle"
            fill="#475569"
            fontSize={9.5}
            fontFamily="IBM Plex Mono, monospace"
          >
            {fmtOhm(circuit.rsig!)}
          </text>
          <line x1={132} y1={166} x2={174} y2={166} stroke="#1e293b" strokeWidth={1.8} />
        </>
      ) : (
        <line x1={58} y1={166} x2={174} y2={166} stroke="#1e293b" strokeWidth={1.8} />
      )}

      {/* Input terminal vi label */}
      <circle cx={150} cy={166} r={2.8} fill="#1e3a5f" />
      <text x={150} y={149} textAnchor="middle" fill="#1e3a5f" fontSize={10} fontWeight={700}>
        {renderSvgNotation('vi', 10)}
      </text>

      {/* Input Coupling Capacitor C1 */}
      <CapacitorH x={178} y={166} />
      <text x={178} y={146} textAnchor="middle" fill="#1e3a5f" fontSize={11} fontWeight={700}>
        {renderSvgNotation('C1', 11)}
      </text>
      {circuit.c1Label && (
        <text
          x={178}
          y={191}
          textAnchor="middle"
          fill="#64748b"
          fontSize={9.5}
          fontFamily="IBM Plex Mono, monospace"
        >
          {circuit.c1Label}
        </text>
      )}
      <line x1={182} y1={166} x2={260} y2={166} stroke="#1e293b" strokeWidth={1.8} />

      {/* Voltage Divider R1 and R2 */}
      <circle cx={260} cy={32} r={3} fill="#1e293b" />
      <ResistorV x={260} y1={32} y2={166} />
      <text x={244} y={96} textAnchor="end" fill="#0f172a" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation('R1', 11.5)}
      </text>
      {circuit.r1 !== undefined && (
        <text
          x={244}
          y={111}
          textAnchor="end"
          fill="#475569"
          fontSize={10}
          fontFamily="IBM Plex Mono, monospace"
        >
          {fmtOhm(circuit.r1)}
        </text>
      )}

      <circle cx={260} cy={166} r={3.5} fill="#1e3a5f" />
      <line x1={260} y1={166} x2={388} y2={166} stroke="#1e293b" strokeWidth={1.8} />
      <text x={320} y={156} textAnchor="middle" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        Base (B)
      </text>

      <ResistorV x={260} y1={166} y2={316} />
      <text x={244} y={240} textAnchor="end" fill="#0f172a" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation('R2', 11.5)}
      </text>
      {circuit.r2 !== undefined && (
        <text
          x={244}
          y={255}
          textAnchor="end"
          fill="#475569"
          fontSize={10}
          fontFamily="IBM Plex Mono, monospace"
        >
          {fmtOhm(circuit.r2)}
        </text>
      )}

      {/* Collector Resistor RC */}
      <circle cx={440} cy={32} r={3} fill="#1e293b" />
      <ResistorV x={440} y1={32} y2={132} />
      <text x={456} y={76} fill="#0f172a" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation('RC', 11.5)}
      </text>
      {circuit.rc !== undefined && (
        <text
          x={456}
          y={91}
          fill="#475569"
          fontSize={10}
          fontFamily="IBM Plex Mono, monospace"
        >
          {fmtOhm(circuit.rc)}
        </text>
      )}

      {/* Collector Node C */}
      <circle cx={440} cy={132} r={3.5} fill="#1e3a5f" />
      <text x={430} y={124} textAnchor="end" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        C
      </text>

      {/* NPN BJT */}
      <NpnBjtSymbol bx={396} by={166} cx={440} cyTop={132} cyBot={200} />
      <text x={462} y={168} fill="#334155" fontSize={10.5} fontWeight={700}>
        Q1
      </text>
      {circuit.beta !== undefined && (
        <text
          x={462}
          y={182}
          fill="#475569"
          fontSize={9.5}
          fontFamily="IBM Plex Mono, monospace"
        >
          β = {circuit.beta}
        </text>
      )}

      {/* Emitter Branch: Single RE or Split RE1 + RE2 */}
      <circle cx={440} cy={200} r={3.5} fill="#1e3a5f" />
      <text x={428} y={204} textAnchor="end" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        E
      </text>

      {isSplitRe ? (
        <>
          <ResistorV x={440} y1={200} y2={256} />
          <text x={425} y={226} textAnchor="end" fill="#0f172a" fontSize={10.5} fontWeight={700}>
            {renderSvgNotation('RE1', 10.5)}
          </text>
          <text
            x={425}
            y={239}
            textAnchor="end"
            fill="#475569"
            fontSize={9.5}
            fontFamily="IBM Plex Mono, monospace"
          >
            {fmtOhm(circuit.re1!)}
          </text>

          <circle cx={440} cy={256} r={3} fill="#1e3a5f" />
          <ResistorV x={440} y1={256} y2={316} />
          <text x={425} y={284} textAnchor="end" fill="#0f172a" fontSize={10.5} fontWeight={700}>
            {renderSvgNotation('RE2', 10.5)}
          </text>
          <text
            x={425}
            y={297}
            textAnchor="end"
            fill="#475569"
            fontSize={9.5}
            fontFamily="IBM Plex Mono, monospace"
          >
            {fmtOhm(circuit.re2!)}
          </text>

          {/* CE bypassing RE2 */}
          {hasCe && (
            <g>
              <line x1={440} y1={256} x2={522} y2={256} stroke="#1e3a5f" strokeWidth={1.6} />
              <line x1={522} y1={256} x2={522} y2={282} stroke="#1e3a5f" strokeWidth={1.6} />
              <CapacitorV x={522} y={286} />
              <line x1={522} y1={290} x2={522} y2={316} stroke="#1e3a5f" strokeWidth={1.6} />
              <text x={540} y={285} fill="#1e3a5f" fontSize={11} fontWeight={700}>
                {renderSvgNotation('CE', 11)}
              </text>
              <text
                x={540}
                y={298}
                fill="#64748b"
                fontSize={9.5}
                fontFamily="IBM Plex Mono, monospace"
              >
                {circuit.ceLabel ?? '100 µF'}
              </text>
            </g>
          )}
        </>
      ) : (
        <>
          <ResistorV x={440} y1={200} y2={316} />
          <text x={425} y={256} textAnchor="end" fill="#0f172a" fontSize={11.5} fontWeight={700}>
            {renderSvgNotation('RE', 11.5)}
          </text>
          {circuit.re !== undefined && (
            <text
              x={425}
              y={271}
              textAnchor="end"
              fill="#475569"
              fontSize={10}
              fontFamily="IBM Plex Mono, monospace"
            >
              {fmtOhm(circuit.re)}
            </text>
          )}

          {hasCe ? (
            <g>
              <line x1={440} y1={214} x2={522} y2={214} stroke="#1e3a5f" strokeWidth={1.6} />
              <circle cx={440} cy={214} r={2.8} fill="#1e3a5f" />
              <line x1={522} y1={214} x2={522} y2={260} stroke="#1e3a5f" strokeWidth={1.6} />
              <CapacitorV x={522} y={264} />
              <line x1={522} y1={268} x2={522} y2={316} stroke="#1e3a5f" strokeWidth={1.6} />
              <text x={538} y={262} fill="#1e3a5f" fontSize={11} fontWeight={700}>
                {renderSvgNotation('CE', 11)}
              </text>
              <text
                x={538}
                y={276}
                fill="#64748b"
                fontSize={9.5}
                fontFamily="IBM Plex Mono, monospace"
              >
                {circuit.ceLabel ?? '100 µF'}
              </text>
            </g>
          ) : (
            <text
              x={460}
              y={260}
              fill="#64748b"
              fontSize={9.5}
              fontFamily="IBM Plex Mono, monospace"
            >
              (No CE — Unbypassed)
            </text>
          )}
        </>
      )}

      {/* Output Coupling Capacitor C2 + Load RL */}
      <line x1={440} y1={132} x2={546} y2={132} stroke="#1e293b" strokeWidth={1.8} />
      <CapacitorH x={550} y={132} />
      <text x={550} y={113} textAnchor="middle" fill="#1e3a5f" fontSize={11} fontWeight={700}>
        {renderSvgNotation('C2', 11)}
      </text>
      {circuit.c2Label && (
        <text
          x={550}
          y={156}
          textAnchor="middle"
          fill="#64748b"
          fontSize={9.5}
          fontFamily="IBM Plex Mono, monospace"
        >
          {circuit.c2Label}
        </text>
      )}
      <line x1={554} y1={132} x2={652} y2={132} stroke="#1e293b" strokeWidth={1.8} />

      {/* Output Terminal vo */}
      <circle cx={652} cy={132} r={3.5} fill="#ffffff" stroke="#102a4c" strokeWidth={2} />
      <text x={668} y={136} fill="#102a4c" fontSize={12} fontWeight={700}>
        {renderSvgNotation('vo', 12)}
      </text>

      {hasRl ? (
        <g>
          <circle cx={652} cy={132} r={3} fill="#1e293b" />
          <ResistorV x={652} y1={132} y2={316} />
          <text x={668} y={220} fill="#0f172a" fontSize={11.5} fontWeight={700}>
            {renderSvgNotation('RL', 11.5)}
          </text>
          <text
            x={668}
            y={235}
            fill="#475569"
            fontSize={10}
            fontFamily="IBM Plex Mono, monospace"
          >
            {fmtOhm(circuit.rl!)}
          </text>
        </g>
      ) : (
        <text
          x={668}
          y={153}
          fill="#64748b"
          fontSize={9.5}
          fontFamily="IBM Plex Mono, monospace"
        >
          (Open / No RL)
        </text>
      )}

      {/* Common Ground Bus */}
      <line
        x1={58}
        y1={316}
        x2={hasRl ? 652 : hasCe ? 522 : 440}
        y2={316}
        stroke="#1e293b"
        strokeWidth={1.8}
      />
      <GroundSymbol x={350} y={316} />
      <text x={350} y={350} textAnchor="middle" fill="#64748b" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
        GND (0 V)
      </text>
    </svg>
  );
};

// ============================================================================
// 3. DC EQUIVALENT CIRCUIT (CAPACITORS OPEN-CIRCUITED)
// ============================================================================

export const DcEquivalentCircuitSvg: React.FC<{ circuit: CircuitConfig }> = ({
  circuit,
}) => (
  <svg
    viewBox="0 0 640 325"
    className="w-full max-w-2xl mx-auto h-auto block"
    role="img"
    aria-label="DC equivalent circuit with coupling and bypass capacitors open-circuited"
  >
    <text
      x={320}
      y={18}
      textAnchor="middle"
      fill="#475569"
      fontSize={10.5}
      fontFamily="IBM Plex Mono, monospace"
      fontWeight={600}
    >
      DC EQUIVALENT (C1, C2, CE OPEN-CIRCUITED → AC SOURCE &amp; LOAD ISOLATED)
    </text>

    {/* +VCC Rail */}
    <line x1={180} y1={46} x2={380} y2={46} stroke="#102a4c" strokeWidth={2.2} />
    <circle cx={280} cy={46} r={3.5} fill="#102a4c" />
    <text
      x={280}
      y={36}
      textAnchor="middle"
      fill="#102a4c"
      fontSize={12}
      fontWeight={700}
      fontFamily="IBM Plex Mono, monospace"
    >
      +{renderSvgNotation('VCC', 12)} = {fmtV(circuit.vcc, circuit.vcc % 1 === 0 ? 0 : 1)}
    </text>

    {/* Open C1 indicator */}
    <line x1={96} y1={164} x2={132} y2={164} stroke="#94a3b8" strokeWidth={1.4} strokeDasharray="4 3" />
    <circle cx={132} cy={164} r={3} fill="#ffffff" stroke="#94a3b8" strokeWidth={1.5} />
    <circle cx={154} cy={164} r={3} fill="#ffffff" stroke="#94a3b8" strokeWidth={1.5} />
    <line x1={154} y1={164} x2={180} y2={164} stroke="#94a3b8" strokeWidth={1.4} strokeDasharray="4 3" />
    <text x={143} y={152} textAnchor="middle" fill="#64748b" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
      C1 Open
    </text>

    {/* R1 & R2 */}
    <ResistorV x={180} y1={46} y2={164} />
    <text x={165} y={102} textAnchor="end" fill="#0f172a" fontSize={11} fontWeight={700}>
      {renderSvgNotation('R1', 11)}
    </text>
    {circuit.r1 && (
      <text x={165} y={116} textAnchor="end" fill="#475569" fontSize={10} fontFamily="IBM Plex Mono, monospace">
        {fmtOhm(circuit.r1)}
      </text>
    )}

    <circle cx={180} cy={164} r={3.2} fill="#1e3a5f" />
    <line x1={180} y1={164} x2={328} y2={164} stroke="#1e293b" strokeWidth={1.8} />
    <text x={252} y={155} textAnchor="middle" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
      {renderSvgNotation('IBQ', 10.5)} →
    </text>

    <ResistorV x={180} y1={164} y2={284} />
    <text x={165} y={224} textAnchor="end" fill="#0f172a" fontSize={11} fontWeight={700}>
      {renderSvgNotation('R2', 11)}
    </text>
    {circuit.r2 && (
      <text x={165} y={238} textAnchor="end" fill="#475569" fontSize={10} fontFamily="IBM Plex Mono, monospace">
        {fmtOhm(circuit.r2)}
      </text>
    )}

    {/* Collector RC */}
    <ResistorV x={380} y1={46} y2={130} />
    <text x={396} y={85} fill="#0f172a" fontSize={11} fontWeight={700}>
      {renderSvgNotation('RC', 11)}
    </text>
    {circuit.rc && (
      <text x={396} y={99} fill="#475569" fontSize={10} fontFamily="IBM Plex Mono, monospace">
        {fmtOhm(circuit.rc)}
      </text>
    )}

    {/* Open C2 indicator */}
    <circle cx={380} cy={130} r={3.2} fill="#1e3a5f" />
    <line x1={380} y1={130} x2={446} y2={130} stroke="#94a3b8" strokeWidth={1.4} strokeDasharray="4 3" />
    <circle cx={446} cy={130} r={3} fill="#ffffff" stroke="#94a3b8" strokeWidth={1.5} />
    <circle cx={468} cy={130} r={3} fill="#ffffff" stroke="#94a3b8" strokeWidth={1.5} />
    <text x={457} y={118} textAnchor="middle" fill="#64748b" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
      C2 Open (RL isolated)
    </text>

    {/* BJT */}
    <NpnBjtSymbol bx={336} by={164} cx={380} cyTop={130} cyBot={198} />
    <text x={322} y={153} textAnchor="end" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
      B
    </text>
    <text x={392} y={122} textAnchor="start" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
      C
    </text>
    <text x={392} y={204} textAnchor="start" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
      E
    </text>
    <text x={410} y={168} fill="#334155" fontSize={10.5} fontWeight={700}>
      Q1 (β = {circuit.beta ?? 100})
    </text>
    <text x={410} y={183} fill="#475569" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
      {renderSvgNotation('VBE', 9.5)} = {fmtV(circuit.vbe ?? 0.7, 1)}
    </text>

    {/* Emitter RE */}
    <circle cx={380} cy={198} r={3.2} fill="#1e3a5f" />
    <ResistorV x={380} y1={198} y2={284} />
    <text x={365} y={240} textAnchor="end" fill="#0f172a" fontSize={11} fontWeight={700}>
      {renderSvgNotation('RE', 11)}
    </text>
    {circuit.re !== undefined && (
      <text x={365} y={254} textAnchor="end" fill="#475569" fontSize={10} fontFamily="IBM Plex Mono, monospace">
        {fmtOhm(circuit.re)}
      </text>
    )}

    {/* Open CE indicator */}
    {circuit.hasCeBypass !== false && (
      <g>
        <line x1={380} y1={212} x2={466} y2={212} stroke="#94a3b8" strokeWidth={1.3} strokeDasharray="4 3" />
        <line x1={466} y1={212} x2={466} y2={236} stroke="#94a3b8" strokeWidth={1.3} strokeDasharray="4 3" />
        <circle cx={466} cy={236} r={3} fill="#ffffff" stroke="#94a3b8" strokeWidth={1.5} />
        <circle cx={466} cy={258} r={3} fill="#ffffff" stroke="#94a3b8" strokeWidth={1.5} />
        <line x1={466} y1={258} x2={466} y2={284} stroke="#94a3b8" strokeWidth={1.3} strokeDasharray="4 3" />
        <text x={480} y={250} fill="#64748b" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
          CE Open (DC sees full RE)
        </text>
      </g>
    )}

    {/* Ground bus */}
    <line x1={180} y1={284} x2={466} y2={284} stroke="#1e293b" strokeWidth={1.8} />
    <GroundSymbol x={280} y={284} />
  </svg>
);

// ============================================================================
// 4. THEVENIN EQUIVALENT DC BIAS CIRCUIT
// ============================================================================

export const TheveninEquivalentCircuitSvg: React.FC<{
  circuit: CircuitConfig;
  dc?: DcSolution;
}> = ({ circuit, dc }) => {
  const vTh =
    dc?.vTh ??
    (circuit.r1 && circuit.r2 ? circuit.vcc * (circuit.r2 / (circuit.r1 + circuit.r2)) : 0);
  const rTh =
    dc?.rTh ?? (circuit.r1 && circuit.r2 ? parallel(circuit.r1, circuit.r2) : 0);

  return (
    <svg
      viewBox="0 0 600 315"
      className="w-full max-w-2xl mx-auto h-auto block"
      role="img"
      aria-label="Thevenin equivalent DC bias circuit for base-emitter loop analysis"
    >
      <text
        x={300}
        y={18}
        textAnchor="middle"
        fill="#475569"
        fontSize={10.5}
        fontFamily="IBM Plex Mono, monospace"
        fontWeight={600}
      >
        THÉVENIN EQUIVALENT DC BIAS CIRCUIT (BASE–EMITTER KVL LOOP)
      </text>

      {/* +VCC collector supply */}
      <line x1={356} y1={44} x2={424} y2={44} stroke="#102a4c" strokeWidth={2.2} />
      <circle cx={390} cy={44} r={3.5} fill="#102a4c" />
      <text
        x={390}
        y={34}
        textAnchor="middle"
        fill="#102a4c"
        fontSize={12}
        fontWeight={700}
        fontFamily="IBM Plex Mono, monospace"
      >
        +{renderSvgNotation('VCC', 12)} = {fmtV(circuit.vcc, circuit.vcc % 1 === 0 ? 0 : 1)}
      </text>

      {/* VTh Voltage Source */}
      <circle cx={116} cy={222} r={18} fill="#ffffff" stroke="#102a4c" strokeWidth={2} />
      <text x={116} y={216} textAnchor="middle" fill="#102a4c" fontSize={12} fontWeight={700}>
        +
      </text>
      <text x={116} y={234} textAnchor="middle" fill="#102a4c" fontSize={12} fontWeight={700}>
        −
      </text>
      <text x={90} y={218} textAnchor="end" fill="#102a4c" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation('VTh', 11.5)}
      </text>
      <text
        x={90}
        y={233}
        textAnchor="end"
        fill="#475569"
        fontSize={10.5}
        fontFamily="IBM Plex Mono, monospace"
      >
        {fmtV(vTh, 2)}
      </text>
      <line x1={116} y1={240} x2={116} y2={278} stroke="#1e293b" strokeWidth={1.8} />
      <line x1={116} y1={204} x2={116} y2={160} stroke="#1e293b" strokeWidth={1.8} />

      {/* RTh Resistor */}
      <ResistorH x1={116} x2={290} y={160} />
      <text x={203} y={145} textAnchor="middle" fill="#0f172a" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation('RTh', 11.5)} = {renderSvgNotation('R1', 10.5)} ∥ {renderSvgNotation('R2', 10.5)}
      </text>
      <text
        x={203}
        y={179}
        textAnchor="middle"
        fill="#475569"
        fontSize={10.5}
        fontFamily="IBM Plex Mono, monospace"
      >
        {fmtOhm(rTh)}
      </text>

      {/* Base lead & IB arrow */}
      <line x1={290} y1={160} x2={338} y2={160} stroke="#1e293b" strokeWidth={1.8} />
      <text x={312} y={150} textAnchor="middle" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        {renderSvgNotation('IB', 10.5)} →
      </text>

      {/* Collector RC */}
      <ResistorV x={390} y1={44} y2={126} />
      <text x={406} y={82} fill="#0f172a" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation('RC', 11.5)}
      </text>
      {circuit.rc !== undefined && (
        <text x={406} y={96} fill="#475569" fontSize={10.5} fontFamily="IBM Plex Mono, monospace">
          {fmtOhm(circuit.rc)}
        </text>
      )}

      {/* BJT */}
      <NpnBjtSymbol bx={346} by={160} cx={390} cyTop={126} cyBot={194} />
      <text x={332} y={176} textAnchor="end" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        B
      </text>
      <text x={402} y={124} textAnchor="start" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        C
      </text>
      <text x={402} y={199} textAnchor="start" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        E
      </text>
      <text x={422} y={154} fill="#334155" fontSize={10.5} fontWeight={700}>
        Q1 (β = {circuit.beta ?? 100})
      </text>
      <text x={422} y={169} fill="#1e3a5f" fontSize={10} fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('VBE', 10)} = {fmtV(circuit.vbe ?? 0.7, 1)}
      </text>

      {/* Emitter RE */}
      <ResistorV x={390} y1={194} y2={278} />
      <text x={406} y={236} fill="#0f172a" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation('RE', 11.5)}
      </text>
      {circuit.re !== undefined && (
        <text x={406} y={251} fill="#475569" fontSize={10.5} fontFamily="IBM Plex Mono, monospace">
          {fmtOhm(circuit.re)}
        </text>
      )}

      {/* Ground bus */}
      <line x1={116} y1={278} x2={390} y2={278} stroke="#1e293b" strokeWidth={1.8} />
      <GroundSymbol x={253} y={278} />
    </svg>
  );
};

// ============================================================================
// 5. AC MIDBAND EQUIVALENT CIRCUIT
// ============================================================================

export const AcEquivalentCircuitSvg: React.FC<{ circuit: CircuitConfig }> = ({
  circuit,
}) => {
  const rB = circuit.r1 && circuit.r2 ? parallel(circuit.r1, circuit.r2) : 0;
  const reUnb =
    circuit.re1 !== undefined && circuit.re1 > 0
      ? circuit.re1
      : circuit.hasCeBypass === false
      ? circuit.re ?? 0
      : 0;
  const hasRsig = (circuit.rsig ?? 0) > 0;
  const hasRl = circuit.rl !== undefined && Number.isFinite(circuit.rl);

  return (
    <svg
      viewBox="0 0 700 290"
      className="w-full max-w-3xl mx-auto h-auto block"
      role="img"
      aria-label="AC midband equivalent circuit with DC supply grounded and capacitors shorted"
    >
      <text
        x={350}
        y={18}
        textAnchor="middle"
        fill="#475569"
        fontSize={10.5}
        fontFamily="IBM Plex Mono, monospace"
        fontWeight={600}
      >
        AC MIDBAND EQUIVALENT (VCC → AC GND, C1 &amp; C2 SHORTED,{' '}
        {reUnb === 0 ? 'CE SHORTED → EMITTER AT AC GND' : `RE = ${fmtOhm(reUnb)} UNBYPASSED`})
      </text>

      {/* Input source */}
      <circle cx={60} cy={176} r={16} fill="#ffffff" stroke="#1e3a5f" strokeWidth={1.8} />
      <path d="M 50 176 Q 55 167 60 176 T 70 176" fill="none" stroke="#1e3a5f" strokeWidth={1.6} />
      <text x={38} y={180} textAnchor="end" fill="#1e3a5f" fontSize={11.5} fontWeight={700}>
        {renderSvgNotation(hasRsig ? 'vs' : 'vi', 11.5)}
      </text>
      <line x1={60} y1={160} x2={60} y2={122} stroke="#1e293b" strokeWidth={1.8} />
      <line x1={60} y1={192} x2={60} y2={244} stroke="#1e293b" strokeWidth={1.8} />

      {hasRsig ? (
        <>
          <ResistorH x1={60} x2={156} y={122} />
          <text x={108} y={108} textAnchor="middle" fill="#0f172a" fontSize={10.5} fontWeight={700}>
            {renderSvgNotation('Rsig', 10.5)} = {fmtOhm(circuit.rsig!)}
          </text>
          <line x1={156} y1={122} x2={212} y2={122} stroke="#1e293b" strokeWidth={1.8} />
        </>
      ) : (
        <line x1={60} y1={122} x2={212} y2={122} stroke="#1e293b" strokeWidth={1.8} />
      )}

      {/* RB = R1 || R2 to ground */}
      <circle cx={212} cy={122} r={3.2} fill="#1e3a5f" />
      <ResistorV x={212} y1={122} y2={244} />
      <text x={196} y={178} textAnchor="end" fill="#0f172a" fontSize={11} fontWeight={700}>
        {renderSvgNotation('RB', 11)}
      </text>
      <text x={196} y={193} textAnchor="end" fill="#475569" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
        {renderSvgNotation('R1', 9.5)}∥{renderSvgNotation('R2', 9.5)} = {fmtOhm(rB)}
      </text>

      {/* Base connection */}
      <line x1={212} y1={122} x2={316} y2={122} stroke="#1e293b" strokeWidth={1.8} />
      <text x={264} y={113} textAnchor="middle" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        {renderSvgNotation('vi', 10.5)} → B
      </text>

      {/* BJT */}
      <NpnBjtSymbol bx={324} by={122} cx={368} cyTop={84} cyBot={156} />
      <circle cx={368} cy={84} r={3.2} fill="#1e3a5f" />
      <circle cx={368} cy={156} r={3.2} fill="#1e3a5f" />
      <text x={312} y={138} textAnchor="end" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        B
      </text>
      <text x={378} y={76} textAnchor="start" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        C
      </text>
      <text x={356} y={162} textAnchor="end" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        E
      </text>

      {/* Emitter: directly to ground or through unbypassed RE */}
      {reUnb === 0 ? (
        <line x1={368} y1={156} x2={368} y2={244} stroke="#1e293b" strokeWidth={1.8} />
      ) : (
        <>
          <ResistorV x={368} y1={156} y2={244} />
          <text x={384} y={198} fill="#0f172a" fontSize={10.5} fontWeight={700}>
            {renderSvgNotation(circuit.re1 ? 'RE1' : 'RE', 10.5)}
          </text>
          <text x={384} y={212} fill="#475569" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
            {fmtOhm(reUnb)}
          </text>
        </>
      )}

      {/* Collector bus to RC and RL to ground */}
      <line x1={368} y1={84} x2={598} y2={84} stroke="#1e293b" strokeWidth={1.8} />
      <circle cx={486} cy={84} r={3.2} fill="#1e3a5f" />
      <ResistorV x={486} y1={84} y2={244} />
      <text x={470} y={162} textAnchor="end" fill="#0f172a" fontSize={11} fontWeight={700}>
        {renderSvgNotation('RC', 11)}
      </text>
      {circuit.rc && (
        <text x={470} y={176} textAnchor="end" fill="#475569" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
          {fmtOhm(circuit.rc)}
        </text>
      )}

      {hasRl && (
        <>
          <circle cx={598} cy={84} r={3.2} fill="#1e3a5f" />
          <ResistorV x={598} y1={84} y2={244} />
          <text x={614} y={162} fill="#0f172a" fontSize={11} fontWeight={700}>
            {renderSvgNotation('RL', 11)}
          </text>
          <text x={614} y={176} fill="#475569" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
            {fmtOhm(circuit.rl!)}
          </text>
        </>
      )}

      <circle cx={hasRl ? 654 : 598} cy={84} r={3.5} fill="#ffffff" stroke="#102a4c" strokeWidth={2} />
      {hasRl && <line x1={598} y1={84} x2={650} y2={84} stroke="#1e293b" strokeWidth={1.8} />}
      <text x={hasRl ? 664 : 610} y={88} fill="#102a4c" fontSize={12} fontWeight={700}>
        {renderSvgNotation('vo', 12)}
      </text>

      {/* AC Ground Bus */}
      <line x1={60} y1={244} x2={hasRl ? 598 : 486} y2={244} stroke="#1e293b" strokeWidth={1.8} />
      <GroundSymbol x={340} y={244} />
      <text x={340} y={278} textAnchor="middle" fill="#64748b" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
        AC GROUND
      </text>
    </svg>
  );
};

// ============================================================================
// 6. SMALL-SIGNAL HYBRID-π EQUIVALENT CIRCUIT
// ============================================================================

export const HybridPiCircuitSvg: React.FC<{
  circuit: CircuitConfig;
  rPiOhm?: number;
  gmSiemens?: number;
  roOhm?: number;
}> = ({ circuit, rPiOhm, gmSiemens, roOhm }) => {
  const rB = circuit.r1 && circuit.r2 ? parallel(circuit.r1, circuit.r2) : 0;
  const reUnb =
    circuit.re1 !== undefined && circuit.re1 > 0
      ? circuit.re1
      : circuit.hasCeBypass === false
      ? circuit.re ?? 0
      : 0;
  const hasRsig = (circuit.rsig ?? 0) > 0;
  const hasRl = circuit.rl !== undefined && Number.isFinite(circuit.rl);
  const hasRo = roOhm !== undefined && Number.isFinite(roOhm);
  const emitterY = reUnb > 0 ? 182 : 244;

  return (
    <svg
      viewBox="0 0 780 305"
      className="w-full max-w-3xl mx-auto h-auto block"
      role="img"
      aria-label="Small-signal hybrid-pi equivalent circuit showing RB, r-pi, controlled source gm v-pi, optional RE and ro, RC, and RL"
    >
      <text
        x={390}
        y={18}
        textAnchor="middle"
        fill="#475569"
        fontSize={10.5}
        fontFamily="IBM Plex Mono, monospace"
        fontWeight={600}
      >
        SMALL-SIGNAL HYBRID-π EQUIVALENT CIRCUIT (DISTINGUISHING {renderSvgNotation('Rib', 10.5)} FROM TOTAL{' '}
        {renderSvgNotation('Rin', 10.5)})
      </text>

      {/* Input Source */}
      <circle cx={52} cy={170} r={15} fill="#ffffff" stroke="#1e3a5f" strokeWidth={1.8} />
      <path d="M 43 170 Q 47.5 162 52 170 T 61 170" fill="none" stroke="#1e3a5f" strokeWidth={1.5} />
      <text x={32} y={174} textAnchor="end" fill="#1e3a5f" fontSize={11} fontWeight={700}>
        {renderSvgNotation(hasRsig ? 'vs' : 'vi', 11)}
      </text>
      <line x1={52} y1={155} x2={52} y2={92} stroke="#1e293b" strokeWidth={1.8} />
      <line x1={52} y1={185} x2={52} y2={244} stroke="#1e293b" strokeWidth={1.8} />

      {hasRsig ? (
        <>
          <ResistorH x1={52} x2={138} y={92} />
          <text x={95} y={78} textAnchor="middle" fill="#0f172a" fontSize={10} fontWeight={700}>
            {renderSvgNotation('Rsig', 10)} = {fmtOhm(circuit.rsig!)}
          </text>
          <line x1={138} y1={92} x2={192} y2={92} stroke="#1e293b" strokeWidth={1.8} />
        </>
      ) : (
        <line x1={52} y1={92} x2={192} y2={92} stroke="#1e293b" strokeWidth={1.8} />
      )}

      {/* Rin total indicator */}
      <text x={165} y={64} textAnchor="middle" fill="#102a4c" fontSize={10} fontWeight={700}>
        {renderSvgNotation('Rin', 10)} (total) →
      </text>

      {/* RB = R1 || R2 */}
      <circle cx={192} cy={92} r={3.2} fill="#1e3a5f" />
      <ResistorV x={192} y1={92} y2={244} />
      <text x={176} y={162} textAnchor="end" fill="#0f172a" fontSize={10.5} fontWeight={700}>
        {renderSvgNotation('RB', 10.5)}
      </text>
      <text x={176} y={176} textAnchor="end" fill="#475569" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
        {fmtOhm(rB)}
      </text>

      {/* Base node B and Rib indicator */}
      <line x1={192} y1={92} x2={316} y2={92} stroke="#1e293b" strokeWidth={1.8} />
      <text x={256} y={64} textAnchor="middle" fill="#1e3a5f" fontSize={10} fontWeight={700}>
        {renderSvgNotation('Rib', 10)} (BJT) →
      </text>
      <circle cx={316} cy={92} r={3.5} fill="#1e3a5f" />
      <text x={316} y={81} textAnchor="middle" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        B
      </text>

      {/* rπ from B to E */}
      <ResistorV x={316} y1={92} y2={emitterY} />
      <text x={298} y={128} textAnchor="end" fill="#102a4c" fontSize={11} fontWeight={700}>
        {renderSvgNotation('rπ', 11)}
      </text>
      {rPiOhm !== undefined && (
        <text x={298} y={142} textAnchor="end" fill="#475569" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
          {fmtOhm(rPiOhm)}
        </text>
      )}
      <text x={332} y={114} fill="#1e3a5f" fontSize={10} fontWeight={700}>
        +
      </text>
      <text x={332} y={137} fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        {renderSvgNotation('vπ', 10.5)}
      </text>
      <text x={332} y={160} fill="#1e3a5f" fontSize={10} fontWeight={700}>
        −
      </text>

      {/* Controlled Current Source gm*vπ between C and E */}
      <line x1={438} y1={92} x2={438} y2={116} stroke="#1e293b" strokeWidth={1.8} />
      <polygon
        points="438,116 458,137 438,158 418,137"
        fill="#f1f5f9"
        stroke="#102a4c"
        strokeWidth={2}
      />
      <line x1={438} y1={124} x2={438} y2={147} stroke="#102a4c" strokeWidth={1.8} />
      <polygon points="434,143 442,143 438,151" fill="#102a4c" />
      <line x1={438} y1={158} x2={438} y2={emitterY} stroke="#1e293b" strokeWidth={1.8} />

      <text x={464} y={134} fill="#102a4c" fontSize={10.5} fontWeight={700}>
        {renderSvgNotation('gm·vπ', 10.5)}
      </text>
      {gmSiemens !== undefined && (
        <text x={464} y={148} fill="#475569" fontSize={9.2} fontFamily="IBM Plex Mono, monospace">
          ({(gmSiemens * 1e3).toFixed(1)} mS)
        </text>
      )}

      {/* Emitter node E and optional unbypassed RE */}
      {reUnb > 0 ? (
        <g>
          <line x1={316} y1={emitterY} x2={438} y2={emitterY} stroke="#1e293b" strokeWidth={1.8} />
          <circle cx={377} cy={emitterY} r={3.2} fill="#1e3a5f" />
          <text x={377} y={emitterY - 7} textAnchor="middle" fill="#1e3a5f" fontSize={10} fontWeight={700}>
            E
          </text>
          <ResistorV x={377} y1={emitterY} y2={244} />
          <text x={392} y={214} fill="#0f172a" fontSize={10.5} fontWeight={700}>
            {renderSvgNotation(circuit.re1 ? 'RE1' : 'RE', 10.5)} = {fmtOhm(reUnb)}
          </text>
        </g>
      ) : (
        <text x={377} y={236} textAnchor="middle" fill="#1e3a5f" fontSize={10} fontWeight={700}>
          E (AC Ground)
        </text>
      )}

      {/* Collector Rail C */}
      <circle cx={438} cy={92} r={3.5} fill="#1e3a5f" />
      <text x={438} y={81} textAnchor="middle" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        C
      </text>
      <line x1={438} y1={92} x2={hasRl ? 706 : 642} y2={92} stroke="#1e293b" strokeWidth={1.8} />

      {/* Optional ro */}
      {hasRo && (
        <g>
          <circle cx={530} cy={92} r={3} fill="#475569" />
          <ResistorV x={530} y1={92} y2={emitterY} stroke="#475569" />
          {reUnb > 0 && (
            <line x1={438} y1={emitterY} x2={530} y2={emitterY} stroke="#475569" strokeWidth={1.5} />
          )}
          <text x={544} y={156} fill="#334155" fontSize={10.5} fontWeight={700}>
            {renderSvgNotation('ro', 10.5)}
          </text>
          <text x={544} y={170} fill="#475569" fontSize={9.2} fontFamily="IBM Plex Mono, monospace">
            {fmtOhm(roOhm!)}
          </text>
        </g>
      )}

      {/* Collector Resistor RC */}
      <circle cx={604} cy={92} r={3.2} fill="#1e3a5f" />
      <ResistorV x={604} y1={92} y2={244} />
      <text x={618} y={162} fill="#0f172a" fontSize={10.5} fontWeight={700}>
        {renderSvgNotation('RC', 10.5)}
      </text>
      {circuit.rc && (
        <text x={618} y={176} fill="#475569" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
          {fmtOhm(circuit.rc)}
        </text>
      )}

      {/* Rout arrow */}
      <text x={656} y={76} textAnchor="middle" fill="#102a4c" fontSize={10} fontWeight={700}>
        ← {renderSvgNotation('Rout', 10)}
      </text>

      {/* Optional Load RL */}
      {hasRl && (
        <g>
          <circle cx={688} cy={92} r={3.2} fill="#1e3a5f" />
          <ResistorV x={688} y1={92} y2={244} />
          <text x={702} y={162} fill="#0f172a" fontSize={10.5} fontWeight={700}>
            {renderSvgNotation('RL', 10.5)}
          </text>
          <text x={702} y={176} fill="#475569" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
            {fmtOhm(circuit.rl!)}
          </text>
        </g>
      )}

      {/* Output terminal vo */}
      <circle cx={hasRl ? 732 : 668} cy={92} r={3.5} fill="#ffffff" stroke="#102a4c" strokeWidth={2} />
      <line
        x1={hasRl ? 688 : 604}
        y1={92}
        x2={hasRl ? 728 : 664}
        y2={92}
        stroke="#1e293b"
        strokeWidth={1.8}
      />
      <text x={hasRl ? 744 : 680} y={96} fill="#102a4c" fontSize={12} fontWeight={700}>
        {renderSvgNotation('vo', 12)}
      </text>

      {/* Ground Bus */}
      <line x1={52} y1={244} x2={hasRl ? 688 : 604} y2={244} stroke="#1e293b" strokeWidth={1.8} />
      <GroundSymbol x={377} y={244} />
      <text x={377} y={278} textAnchor="middle" fill="#64748b" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
        COMMON GROUND (0 V AC)
      </text>
    </svg>
  );
};

// ============================================================================
// 7. DYNAMIC DC LOAD-LINE GRAPH (EXACT CALCULATED INTERCEPTS & Q-POINT)
// ============================================================================

export const DynamicDcLoadLineSvg: React.FC<{ data: LoadLinePlotData }> = ({ data }) => {
  const x0 = 76;
  const y0 = 248;
  const plotW = 460;
  const plotH = 192;

  const vMax = Math.max(data.vcc * 1.15, 5);
  const iMax = Math.max(
    data.icSatMa * 1.18,
    data.qPoint.icMa * 1.25,
    data.secondaryQPoint ? data.secondaryQPoint.icMa * 1.25 : 0,
    1
  );

  const mapX = (v: number) => x0 + (v / vMax) * plotW;
  const mapY = (iMa: number) => y0 - (iMa / iMax) * plotH;

  const xCut = mapX(data.vcc);
  const ySat = mapY(data.icSatMa);
  const qx = mapX(data.qPoint.vce);
  const qy = mapY(data.qPoint.icMa);

  const xTicks = [0, 0.25, 0.5, 0.75, 1.0].map((f) => ({
    val: data.vcc * f,
    x: mapX(data.vcc * f),
  }));
  const yTicks = [0, 0.25, 0.5, 0.75, 1.0].map((f) => ({
    val: data.icSatMa * f,
    y: mapY(data.icSatMa * f),
  }));

  return (
    <svg
      viewBox="0 0 600 322"
      className="w-full max-w-2xl mx-auto h-auto block"
      role="img"
      aria-label={`DC load line graph with VCE on the horizontal axis and IC on the vertical axis, from saturation (0 V, ${data.icSatMa.toFixed(2)} mA) to cutoff (${data.vcc.toFixed(1)} V, 0 mA), with Q = (VCEQ, ICQ) = (${data.qPoint.vce.toFixed(2)} V, ${data.qPoint.icMa.toFixed(2)} mA)`}
    >
      <text
        x={300}
        y={20}
        textAnchor="middle"
        fill="#102a4c"
        fontSize={12}
        fontWeight={700}
      >
        {data.title ?? 'DC Load Line and Q-Point Plot'}
      </text>

      {/* Gridlines */}
      {xTicks.map((t, i) => (
        <g key={`xt-${i}`}>
          <line
            x1={t.x}
            y1={y0 - plotH}
            x2={t.x}
            y2={y0}
            stroke="#e2e8f0"
            strokeWidth={1}
          />
          <text
            x={t.x}
            y={y0 + 16}
            textAnchor="middle"
            fill="#475569"
            fontSize={9.5}
            fontFamily="IBM Plex Mono, monospace"
          >
            {t.val.toFixed(1)}
          </text>
        </g>
      ))}
      {yTicks.map((t, i) => (
        <g key={`yt-${i}`}>
          <line
            x1={x0}
            y1={t.y}
            x2={x0 + plotW}
            y2={t.y}
            stroke="#e2e8f0"
            strokeWidth={1}
          />
          <text
            x={x0 - 8}
            y={t.y + 3.5}
            textAnchor="end"
            fill="#475569"
            fontSize={9.5}
            fontFamily="IBM Plex Mono, monospace"
          >
            {t.val.toFixed(2)}
          </text>
        </g>
      ))}

      {/* Saturation shaded zone (VCE <= 0.2 V) */}
      <rect
        x={x0}
        y={y0 - plotH}
        width={Math.max(4, mapX(0.2) - x0)}
        height={plotH}
        fill="#fef3c7"
        opacity={0.75}
      />

      {/* Axes */}
      <line x1={x0} y1={y0} x2={x0 + plotW + 14} y2={y0} stroke="#0f172a" strokeWidth={1.8} />
      <polygon
        points={`${x0 + plotW + 14},${y0} ${x0 + plotW + 7},${y0 - 4} ${x0 + plotW + 7},${y0 + 4}`}
        fill="#0f172a"
      />
      <line x1={x0} y1={y0} x2={x0} y2={y0 - plotH - 14} stroke="#0f172a" strokeWidth={1.8} />
      <polygon
        points={`${x0},${y0 - plotH - 14} ${x0 - 4},${y0 - plotH - 7} ${x0 + 4},${y0 - plotH - 7}`}
        fill="#0f172a"
      />

      {/* Axis titles */}
      <text x={x0 + plotW / 2} y={y0 + 36} textAnchor="middle" fill="#102a4c" fontSize={11.5} fontWeight={700}>
        Collector–Emitter Voltage {renderSvgNotation('VCE', 11.5)} (V)
      </text>
      <text
        x={22}
        y={y0 - plotH / 2}
        textAnchor="middle"
        fill="#102a4c"
        fontSize={11.5}
        fontWeight={700}
        transform={`rotate(-90 22 ${y0 - plotH / 2})`}
      >
        Collector Current {renderSvgNotation('IC', 11.5)} (mA)
      </text>

      {/* DC Load Line */}
      <line x1={x0} y1={ySat} x2={xCut} y2={y0} stroke="#1e3a5f" strokeWidth={2.6} />

      {/* Saturation Point Marker */}
      <circle cx={x0} cy={ySat} r={4.5} fill="#102a4c" />
      <text
        x={x0 + 10}
        y={ySat - 6}
        fill="#102a4c"
        fontSize={9.5}
        fontWeight={700}
        fontFamily="IBM Plex Mono, monospace"
      >
        Saturation: (0 V, {data.icSatMa.toFixed(2)} mA)
      </text>

      {/* Cutoff Point Marker */}
      <circle cx={xCut} cy={y0} r={4.5} fill="#102a4c" />
      <text
        x={xCut - 6}
        y={y0 - 10}
        textAnchor="end"
        fill="#102a4c"
        fontSize={9.5}
        fontWeight={700}
        fontFamily="IBM Plex Mono, monospace"
      >
        Cutoff: ({data.vcc.toFixed(1)} V, 0 mA)
      </text>

      {/* Optional Target Q-Point (Level 4 verification) */}
      {data.targetQPoint && (
        <g>
          <circle
            cx={mapX(data.targetQPoint.vce)}
            cy={mapY(data.targetQPoint.icMa)}
            r={6.5}
            fill="none"
            stroke="#64748b"
            strokeWidth={1.8}
            strokeDasharray="3 2"
          />
          <text
            x={mapX(data.targetQPoint.vce) + 10}
            y={mapY(data.targetQPoint.icMa) + 16}
            fill="#475569"
            fontSize={9.2}
            fontFamily="IBM Plex Mono, monospace"
          >
            {data.targetQPoint.label}
          </text>
        </g>
      )}

      {/* Optional Secondary Q-Point (beta variation) */}
      {data.secondaryQPoint && (
        <g>
          <line
            x1={mapX(data.secondaryQPoint.vce)}
            y1={mapY(data.secondaryQPoint.icMa)}
            x2={mapX(data.secondaryQPoint.vce)}
            y2={y0}
            stroke="#b45309"
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />
          <line
            x1={x0}
            y1={mapY(data.secondaryQPoint.icMa)}
            x2={mapX(data.secondaryQPoint.vce)}
            y2={mapY(data.secondaryQPoint.icMa)}
            stroke="#b45309"
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />
          <circle
            cx={mapX(data.secondaryQPoint.vce)}
            cy={mapY(data.secondaryQPoint.icMa)}
            r={5}
            fill="#b45309"
            stroke="#ffffff"
            strokeWidth={1.5}
          />
          <text
            x={Math.min(x0 + plotW - 10, mapX(data.secondaryQPoint.vce) + 10)}
            y={Math.max(y0 - plotH + 14, mapY(data.secondaryQPoint.icMa) - 10)}
            fill="#92400e"
            fontSize={9.5}
            fontWeight={700}
            fontFamily="IBM Plex Mono, monospace"
          >
            {data.secondaryQPoint.label} ({data.secondaryQPoint.vce.toFixed(2)} V,{' '}
            {data.secondaryQPoint.icMa.toFixed(2)} mA)
          </text>
        </g>
      )}

      {/* Primary Q-Point with dashed coordinate projections */}
      <line x1={qx} y1={qy} x2={qx} y2={y0} stroke="#0f766e" strokeWidth={1.4} strokeDasharray="4 3" />
      <line x1={x0} y1={qy} x2={qx} y2={qy} stroke="#0f766e" strokeWidth={1.4} strokeDasharray="4 3" />
      <circle cx={qx} cy={qy} r={5.5} fill="#0f766e" stroke="#ffffff" strokeWidth={1.8} />
      <text
        x={qx + 10 > x0 + plotW - 165 ? qx - 10 : qx + 10}
        y={qy < y0 - plotH + 28 ? qy + 16 : qy - 10}
        textAnchor={qx + 10 > x0 + plotW - 165 ? 'end' : 'start'}
        fill="#0f766e"
        fontSize={9.8}
        fontWeight={700}
        fontFamily="IBM Plex Mono, monospace"
      >
        {data.qPoint.label}: ({data.qPoint.vce.toFixed(2)} V, {data.qPoint.icMa.toFixed(2)} mA)
      </text>

      {/* Footer: Standard Q = (VCEQ, ICQ) notation + Operating Region */}
      <text
        x={x0}
        y={312}
        textAnchor="start"
        fill="#102a4c"
        fontSize={9.5}
        fontWeight={700}
        fontFamily="IBM Plex Mono, monospace"
      >
        {renderSvgNotation('Q = (VCEQ, ICQ)', 9.5)} = ({data.qPoint.vce.toFixed(2)} V, {data.qPoint.icMa.toFixed(2)} mA)
      </text>
      <text
        x={x0 + plotW}
        y={312}
        textAnchor="end"
        fill="#334155"
        fontSize={9.2}
        fontFamily="IBM Plex Mono, monospace"
      >
        Region: {data.regionText}
      </text>
    </svg>
  );
};

// ============================================================================
// 8. DYNAMIC AC SMALL-SIGNAL WAVEFORM (180° PHASE INVERSION & GAIN RATIO)
// ============================================================================

export const DynamicAcGainWaveSvg: React.FC<{ data: AcWavePlotData }> = ({ data }) => {
  const x0 = 64;
  const w = 480;
  const cyIn = 72;
  const cyOut = 186;
  const ampIn = 26;
  const ampOutMax = 46;

  const voPrimaryPeakV = (data.viPeakMv * Math.abs(data.avPrimary)) / 1000;
  const voSecondaryPeakV =
    data.avSecondary !== undefined
      ? (data.viPeakMv * Math.abs(data.avSecondary)) / 1000
      : undefined;
  const maxOutV = Math.max(voPrimaryPeakV, voSecondaryPeakV ?? 0, 0.01);

  const buildSine = (cy: number, amp: number, invert: boolean) => {
    const pts: string[] = [];
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * 2 * Math.PI * 2; // 2 cycles
      const x = x0 + (i / steps) * w;
      const val = Math.sin(t) * (invert ? -1 : 1);
      const y = cy - val * amp;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const inPath = buildSine(cyIn, ampIn, false);
  const outPrimaryPath = buildSine(
    cyOut,
    (voPrimaryPeakV / maxOutV) * ampOutMax,
    data.avPrimary < 0
  );
  const outSecondaryPath =
    voSecondaryPeakV !== undefined && data.avSecondary !== undefined
      ? buildSine(
          cyOut,
          Math.max(4, (voSecondaryPeakV / maxOutV) * ampOutMax),
          data.avSecondary < 0
        )
      : null;

  return (
    <svg
      viewBox="0 0 600 264"
      className="w-full max-w-2xl mx-auto h-auto block"
      role="img"
      aria-label="Small-signal input and 180 degree phase-inverted amplified output waveforms"
    >
      <text x={300} y={18} textAnchor="middle" fill="#102a4c" fontSize={12} fontWeight={700}>
        {data.title ?? 'Small-Signal Midband Input vs. Inverted Output Waveform'}
      </text>

      {/* Top panel: vi(t) */}
      <rect x={x0} y={36} width={w} height={72} rx={4} fill="#f8fafc" stroke="#e2e8f0" />
      <line x1={x0} y1={cyIn} x2={x0 + w} y2={cyIn} stroke="#cbd5e1" strokeDasharray="4 3" />
      <path d={inPath} fill="none" stroke="#1e3a5f" strokeWidth={2.2} />
      <text x={x0 - 8} y={cyIn + 4} textAnchor="end" fill="#1e3a5f" fontSize={10.5} fontWeight={700}>
        {renderSvgNotation('vi(t)', 10.5)}
      </text>
      <text
        x={x0 + w - 6}
        y={50}
        textAnchor="end"
        fill="#334155"
        fontSize={9.5}
        fontFamily="IBM Plex Mono, monospace"
      >
        Peak = ±{data.viPeakMv} mV (0° reference)
      </text>

      {/* Bottom panel: vo(t) */}
      <rect x={x0} y={128} width={w} height={114} rx={4} fill="#f8fafc" stroke="#e2e8f0" />
      <line x1={x0} y1={cyOut} x2={x0 + w} y2={cyOut} stroke="#cbd5e1" strokeDasharray="4 3" />
      <path d={outPrimaryPath} fill="none" stroke="#0f766e" strokeWidth={2.4} />
      {outSecondaryPath && (
        <path
          d={outSecondaryPath}
          fill="none"
          stroke="#b45309"
          strokeWidth={2}
          strokeDasharray="6 3"
        />
      )}
      <text x={x0 - 8} y={cyOut + 4} textAnchor="end" fill="#0f766e" fontSize={10.5} fontWeight={700}>
        {renderSvgNotation('vo(t)', 10.5)}
      </text>

      {/* Legend */}
      <text
        x={x0 + 8}
        y={144}
        fill="#0f766e"
        fontSize={9.5}
        fontWeight={700}
        fontFamily="IBM Plex Mono, monospace"
      >
        — {data.primaryLabel}: Av = {data.avPrimary.toFixed(1)} V/V → ±{voPrimaryPeakV.toFixed(2)} V (180° inverted)
      </text>
      {data.secondaryLabel && voSecondaryPeakV !== undefined && data.avSecondary !== undefined && (
        <text
          x={x0 + 8}
          y={234}
          fill="#92400e"
          fontSize={9.5}
          fontWeight={700}
          fontFamily="IBM Plex Mono, monospace"
        >
          -- {data.secondaryLabel}: Av = {data.avSecondary.toFixed(1)} V/V → ±{voSecondaryPeakV.toFixed(2)} V
        </text>
      )}
      <text x={x0 + w} y={256} textAnchor="end" fill="#64748b" fontSize={9.5} fontFamily="IBM Plex Mono, monospace">
        Time t →
      </text>
    </svg>
  );
};

// ============================================================================
// UNIFIED DIAGRAM RENDERER WITH ZOOM LIGHTBOX
// ============================================================================

export interface DiagramCardProps {
  kind: DiagramKind;
  title: string;
  circuit: CircuitConfig;
  dc?: DcSolution;
  rPiOhm?: number;
  gmSiemens?: number;
  roOhm?: number;
  loadLine?: LoadLinePlotData;
  acWave?: AcWavePlotData;
  caption?: string;
}

export const Topic15DiagramCard: React.FC<DiagramCardProps> = ({
  kind,
  title,
  circuit,
  dc,
  rPiOhm,
  gmSiemens,
  roOhm,
  loadLine,
  acWave,
  caption,
}) => {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(100);

  const renderSvg = () => {
    switch (kind) {
      case 'simple-dc':
        return <SimpleBjtDcSvg circuit={circuit} />;
      case 'full-rc-coupled':
        return <RcCoupledFullCircuitSvg circuit={circuit} />;
      case 'dc-equivalent':
        return <DcEquivalentCircuitSvg circuit={circuit} />;
      case 'thevenin-equivalent':
        return <TheveninEquivalentCircuitSvg circuit={circuit} dc={dc} />;
      case 'ac-equivalent':
        return <AcEquivalentCircuitSvg circuit={circuit} />;
      case 'hybrid-pi':
        return (
          <HybridPiCircuitSvg
            circuit={circuit}
            rPiOhm={rPiOhm}
            gmSiemens={gmSiemens}
            roOhm={roOhm}
          />
        );
      case 'dc-load-line':
        return loadLine ? <DynamicDcLoadLineSvg data={loadLine} /> : null;
      case 'ac-gain-wave':
        return acWave ? <DynamicAcGainWaveSvg data={acWave} /> : null;
      default:
        return null;
    }
  };

  return (
    <>
      <div className="rounded border border-slate-200 bg-white overflow-hidden">
        <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#102a4c]">{title}</span>
          <button
            type="button"
            onClick={() => {
              setZoomScale(115);
              setZoomOpen(true);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#1e3a5f] bg-white border border-slate-300 rounded hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            <Maximize2 className="w-3 h-3" />
            Enlarge
          </button>
        </div>

        <div className="p-3 sm:p-4 overflow-x-auto">{renderSvg()}</div>

        {caption && (
          <div className="px-3.5 py-2 bg-slate-50/70 border-t border-slate-200 text-xs text-slate-600">
            {caption}
          </div>
        )}
      </div>

      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="bg-white rounded border border-slate-300 w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-[#102a4c] text-white flex items-center justify-between gap-3">
              <span className="text-sm font-semibold truncate">{title}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setZoomScale((s) => Math.max(85, s - 15))}
                  className="p-1.5 rounded bg-[#1e3a5f] hover:bg-[#142944] text-white"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono px-1.5 tabular-nums">{zoomScale}%</span>
                <button
                  type="button"
                  onClick={() => setZoomScale((s) => Math.min(175, s + 15))}
                  className="p-1.5 rounded bg-[#1e3a5f] hover:bg-[#142944] text-white"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomOpen(false)}
                  className="ml-2 p-1.5 rounded bg-[#1e3a5f] hover:bg-[#142944] text-white"
                  aria-label="Close diagram"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6 bg-white">
              <div
                style={{ width: `${zoomScale}%`, minWidth: '520px' }}
                className="mx-auto transition-[width] duration-150"
              >
                {renderSvg()}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
