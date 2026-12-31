import React from 'react';
import { LessonDiagramId } from '../types/lessonTopic';

/**
 * Shared textbook-grade SVG schematic & response diagram library
 * covering Unit 3 (Feedback & Oscillators), Unit 4 (Power Amplifiers),
 * and Unit 5 (Tuned Amplifiers & Multivibrators).
 */
export const Unit345Diagram: React.FC<{ diagramId: LessonDiagramId }> = ({
  diagramId,
}) => {
  switch (diagramId) {
    case 'fb-general':
      return (
        <svg viewBox="0 0 820 250" className="w-full h-auto block" role="img" aria-label="General feedback amplifier structure with source, mixing node, forward block A, sampling tap, load, and feedback network beta">
          <defs>
            <marker id="u3d-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#102a4c" />
            </marker>
            <marker id="u3d-em" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
            </marker>
          </defs>
          <rect x="20" y="14" width="780" height="222" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          {/* Source box */}
          <rect x="44" y="64" width="84" height="58" rx="7" fill="#eef2ff" stroke="#1e3a5f" strokeWidth="1.8" />
          <text x="86" y="88" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700">Signal</text>
          <text x="86" y="106" textAnchor="middle" fill="#1e3a5f" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">xs, Rs</text>
          <line x1="128" y1="93" x2="184" y2="93" stroke="#102a4c" strokeWidth="2.2" markerEnd="url(#u3d-arr)" />
          <text x="176" y="84" fill="#065f46" fontSize="12" fontWeight="800">+</text>
          {/* Summing node */}
          <circle cx="212" cy="93" r="22" fill="#ffffff" stroke="#102a4c" strokeWidth="2.2" />
          <text x="212" y="98" textAnchor="middle" fill="#102a4c" fontSize="16" fontWeight="800">Σ</text>
          <text x="212" y="58" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="700">Mixing (xi = xs − xf)</text>
          <line x1="234" y1="93" x2="310" y2="93" stroke="#102a4c" strokeWidth="2.2" markerEnd="url(#u3d-arr)" />
          <text x="272" y="84" textAnchor="middle" fill="#1e3a5f" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">xi</text>
          {/* Loaded Amplifier A */}
          <rect x="314" y="55" width="212" height="76" rx="9" fill="#eef3f9" stroke="#1e3a5f" strokeWidth="2.2" />
          <text x="420" y="81" textAnchor="middle" fill="#102a4c" fontSize="12.5" fontWeight="800">Loaded Basic Amplifier A</text>
          <text x="420" y="101" textAnchor="middle" fill="#1e3a5f" fontSize="11" fontFamily="IBM Plex Mono, monospace">Ri, Ro (incl. β loading)</text>
          <text x="420" y="119" textAnchor="middle" fill="#475569" fontSize="10.5">xo = A · xi</text>
          {/* Sampling & Load */}
          <line x1="526" y1="93" x2="672" y2="93" stroke="#102a4c" strokeWidth="2.2" markerEnd="url(#u3d-arr)" />
          <circle cx="606" cy="93" r="5" fill="#059669" />
          <text x="606" y="75" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700">Sampling Tap</text>
          <rect x="676" y="64" width="96" height="58" rx="7" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
          <text x="724" y="88" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700">Load</text>
          <text x="724" y="106" textAnchor="middle" fill="#064e3b" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">RL, xo</text>
          {/* Feedback block */}
          <polyline points="606,98 606,184 528,184" fill="none" stroke="#059669" strokeWidth="2.2" markerEnd="url(#u3d-em)" />
          <rect x="314" y="152" width="212" height="64" rx="9" fill="#ecfdf5" stroke="#059669" strokeWidth="2.2" />
          <text x="420" y="179" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="800">Feedback Network β</text>
          <text x="420" y="200" textAnchor="middle" fill="#064e3b" fontSize="11" fontFamily="IBM Plex Mono, monospace">xf = β · xo  (Unilateral)</text>
          <polyline points="314,184 212,184 212,121" fill="none" stroke="#059669" strokeWidth="2.2" markerEnd="url(#u3d-em)" />
          <text x="262" y="175" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">xf</text>
          <text x="195" y="138" fill="#065f46" fontSize="16" fontWeight="900">−</text>
        </svg>
      );

    case 'fb-properties':
      return (
        <svg viewBox="0 0 820 230" className="w-full h-auto block" role="img" aria-label="Bode magnitude plot showing open-loop gain A and cutoff fH versus closed-loop gain Af and extended cutoff fHf">
          <rect x="20" y="12" width="780" height="206" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="88" y1="178" x2="740" y2="178" stroke="#475569" strokeWidth="1.6" />
          <line x1="88" y1="36" x2="88" y2="178" stroke="#475569" strokeWidth="1.6" />
          {/* Open-loop curve */}
          <path d="M 88 54 L 310 54 L 620 178" fill="none" stroke="#1e3a5f" strokeWidth="3" />
          <text x="195" y="46" textAnchor="middle" fill="#102a4c" fontSize="12" fontWeight="700">Open-Loop Gain |A(jω)|</text>
          {/* Closed-loop curve */}
          <path d="M 88 106 L 440 106 L 620 178" fill="none" stroke="#059669" strokeWidth="3.2" />
          <text x="255" y="98" textAnchor="middle" fill="#065f46" fontSize="12" fontWeight="700">Closed-Loop |Af(jω)| ≈ 1/β</text>
          {/* Vertical dashed markers */}
          <line x1="310" y1="54" x2="310" y2="178" stroke="#1e3a5f" strokeWidth="1.3" strokeDasharray="5 4" />
          <text x="310" y="196" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">fH</text>
          <line x1="440" y1="106" x2="440" y2="178" stroke="#059669" strokeWidth="1.3" strokeDasharray="5 4" />
          <text x="440" y="196" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">fHf = fH(1+Aβ)</text>
          <text x="620" y="196" textAnchor="middle" fill="#334155" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">GBW = const</text>
          {/* Arrows showing gain drop and BW extension */}
          <line x1="120" y1="58" x2="120" y2="102" stroke="#e11d48" strokeWidth="2" />
          <text x="128" y="84" fill="#be123c" fontSize="11" fontWeight="700">÷ (1 + Aβ)</text>
          <line x1="314" y1="150" x2="436" y2="150" stroke="#059669" strokeWidth="2" />
          <text x="375" y="143" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700">× (1 + Aβ)</text>
          <text x="74" y="58" textAnchor="end" fill="#475569" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">dB</text>
          <text x="740" y="196" textAnchor="end" fill="#475569" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">log f →</text>
        </svg>
      );

    case 'fb-four-topologies':
    case 'fb-series-shunt':
    case 'fb-series-series':
    case 'fb-shunt-shunt':
    case 'fb-shunt-series': {
      const cfgMap: Record<
        string,
        { title: string; inMix: string; outSamp: string; ampType: string; gain: string; rif: string; rof: string; ex: string }
      > = {
        'fb-four-topologies': {
          title: 'The Four Basic Negative Feedback Topologies',
          inMix: 'Series (Voltage) or Shunt (Current)',
          outSamp: 'Shunt (Voltage) or Series (Current)',
          ampType: 'V, Gm, Rm, I',
          gain: 'Av, Gm, Rm, Ai',
          rif: 'Series ↑ | Shunt ↓',
          rof: 'Shunt ↓ | Series ↑',
          ex: 'Choose based on signal & load type',
        },
        'fb-series-shunt': {
          title: 'Series–Shunt Feedback (Voltage Amplifier)',
          inMix: 'SERIES mixing (vf subtracts from vs)',
          outSamp: 'SHUNT sampling (samples vo across RL)',
          ampType: 'Voltage Amp (Av)',
          gain: 'Avf = Av / (1 + Avβ)',
          rif: 'Rif = Ri (1 + Aβ)  ↑',
          rof: 'Rof = Ro / (1 + Aβ)  ↓',
          ex: 'Non-inverting Op-Amp, 2-stage CE–CC',
        },
        'fb-series-series': {
          title: 'Series–Series Feedback (Transconductance Amplifier)',
          inMix: 'SERIES mixing (vf subtracts from vs)',
          outSamp: 'SERIES sampling (senses io through RE/RS)',
          ampType: 'Transconductance (Gm)',
          gain: 'Gmf = Gm / (1 + Gmβ)',
          rif: 'Rif = Ri (1 + Aβ)  ↑',
          rof: 'Rof = Ro (1 + Aβ)  ↑',
          ex: 'CE with unbypassed RE, CS with RS',
        },
        'fb-shunt-shunt': {
          title: 'Shunt–Shunt Feedback (Transresistance Amplifier)',
          inMix: 'SHUNT mixing (if subtracts from is)',
          outSamp: 'SHUNT sampling (samples vo via RF)',
          ampType: 'Transresistance (Rm)',
          gain: 'Rmf = Rm / (1 + Rmβ)',
          rif: 'Rif = Ri / (1 + Aβ)  ↓',
          rof: 'Rof = Ro / (1 + Aβ)  ↓',
          ex: 'Inverting Op-Amp, CE with RB–C resistor RF',
        },
        'fb-shunt-series': {
          title: 'Shunt–Series Feedback (Current Amplifier)',
          inMix: 'SHUNT mixing (if subtracts from is)',
          outSamp: 'SERIES sampling (senses io)',
          ampType: 'Current Amp (Ai)',
          gain: 'Aif = Ai / (1 + Aiβ)',
          rif: 'Rif = Ri / (1 + Aβ)  ↓',
          rof: 'Rof = Ro (1 + Aβ)  ↑',
          ex: '2-stage CE–CE with emitter-to-base RF',
        },
      };
      const c = cfgMap[diagramId];
      if (diagramId === 'fb-four-topologies') {
        const items = [
          { name: 'Series–Shunt', type: 'Voltage Amp (vo / vs)', imp: 'Rif ↑   Rof ↓', ex: 'Non-inv Op-Amp', col: '#1e3a5f', bg: '#eef3f9' },
          { name: 'Series–Series', type: 'Transconductance (io / vs)', imp: 'Rif ↑   Rof ↑', ex: 'CE w/ RE', col: '#059669', bg: '#ecfdf5' },
          { name: 'Shunt–Shunt', type: 'Transresistance (vo / is)', imp: 'Rif ↓   Rof ↓', ex: 'Inv Op-Amp / RF', col: '#4f46e5', bg: '#eef2ff' },
          { name: 'Shunt–Series', type: 'Current Amp (io / is)', imp: 'Rif ↓   Rof ↑', ex: '2-Stage BJT', col: '#b45309', bg: '#fffbeb' },
        ];
        return (
          <svg viewBox="0 0 820 220" className="w-full h-auto block" role="img" aria-label="2x2 matrix of the four basic negative feedback topologies showing impedance scaling">
            <text x="410" y="26" textAnchor="middle" fill="#102a4c" fontSize="13.5" fontWeight="800">Input Mixing (First Word)  ×  Output Sampling (Second Word)</text>
            {items.map((it, idx) => {
              const x = idx % 2 === 0 ? 34 : 420;
              const y = idx < 2 ? 44 : 132;
              return (
                <g key={it.name}>
                  <rect x={x} y={y} width="366" height="74" rx="9" fill={it.bg} stroke={it.col} strokeWidth="2" />
                  <text x={x + 18} y={y + 26} fill={it.col} fontSize="13.5" fontWeight="800">{it.name}</text>
                  <text x={x + 348} y={y + 26} textAnchor="end" fill={it.col} fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{it.imp}</text>
                  <text x={x + 18} y={y + 47} fill="#1e293b" fontSize="11.5" fontWeight="600">{it.type}</text>
                  <text x={x + 18} y={y + 63} fill="#475569" fontSize="10.5">Example: {it.ex}</text>
                </g>
              );
            })}
          </svg>
        );
      }
      const isSeriesIn = diagramId.includes('series-');
      const isShuntOut = diagramId.endsWith('-shunt');
      return (
        <svg viewBox="0 0 820 245" className="w-full h-auto block" role="img" aria-label={`${c.title} connection diagram`}>
          <rect x="20" y="12" width="780" height="221" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          <text x="410" y="34" textAnchor="middle" fill="#102a4c" fontSize="13" fontWeight="800">{c.title}</text>
          {/* Input side */}
          <circle cx="88" cy="100" r="18" fill="#eef2ff" stroke="#1e3a5f" strokeWidth="2" />
          <text x="88" y="104" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{isSeriesIn ? 'vs' : 'is'}</text>
          <text x="88" y="74" textAnchor="middle" fill="#475569" fontSize="10">{isSeriesIn ? 'Series Mix' : 'Shunt Mix'}</text>
          {/* Wires to A */}
          <line x1="106" y1="88" x2="270" y2="88" stroke="#102a4c" strokeWidth="2" />
          <line x1="106" y1="112" x2="180" y2="112" stroke="#102a4c" strokeWidth="2" />
          {isSeriesIn ? (
            <>
              <line x1="180" y1="112" x2="180" y2="178" stroke="#059669" strokeWidth="2.2" />
              <line x1="270" y1="112" x2="230" y2="112" stroke="#102a4c" strokeWidth="2" />
              <line x1="230" y1="112" x2="230" y2="178" stroke="#059669" strokeWidth="2.2" />
              <text x="205" y="148" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700">+ vf −</text>
            </>
          ) : (
            <>
              <line x1="180" y1="112" x2="270" y2="112" stroke="#102a4c" strokeWidth="2" />
              <circle cx="196" cy="88" r="4" fill="#059669" />
              <line x1="196" y1="88" x2="196" y2="178" stroke="#059669" strokeWidth="2.2" />
              <text x="216" y="148" fill="#065f46" fontSize="10.5" fontWeight="700">if ↓</text>
            </>
          )}
          {/* Amplifier Block A */}
          <rect x="270" y="64" width="220" height="72" rx="8" fill="#eef3f9" stroke="#1e3a5f" strokeWidth="2.2" />
          <text x="380" y="95" textAnchor="middle" fill="#102a4c" fontSize="13" fontWeight="800">{c.ampType}</text>
          <text x="380" y="116" textAnchor="middle" fill="#1e3a5f" fontSize="11" fontFamily="IBM Plex Mono, monospace">{c.gain}</text>
          {/* Output side */}
          <line x1="490" y1="88" x2="660" y2="88" stroke="#102a4c" strokeWidth="2" />
          <line x1="490" y1="112" x2="660" y2="112" stroke="#102a4c" strokeWidth="2" />
          <rect x="660" y="72" width="26" height="56" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
          <text x="698" y="104" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">RL</text>
          {isShuntOut ? (
            <>
              <circle cx="566" cy="88" r="4" fill="#059669" />
              <circle cx="606" cy="112" r="4" fill="#059669" />
              <line x1="566" y1="88" x2="566" y2="178" stroke="#059669" strokeWidth="2.2" />
              <line x1="606" y1="112" x2="606" y2="178" stroke="#059669" strokeWidth="2.2" />
              <text x="586" y="76" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700">Shunt (vo)</text>
            </>
          ) : (
            <>
              <line x1="566" y1="112" x2="566" y2="178" stroke="#059669" strokeWidth="2.2" />
              <line x1="606" y1="112" x2="606" y2="178" stroke="#059669" strokeWidth="2.2" />
              <rect x="562" y="106" width="48" height="12" fill="#f8fafc" />
              <text x="586" y="76" textAnchor="middle" fill="#065f46" fontSize="10" fontWeight="700">Series (io)</text>
            </>
          )}
          {/* Beta Block */}
          <rect x="176" y="172" width="434" height="44" rx="8" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
          <text x="393" y="198" textAnchor="middle" fill="#065f46" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
            β Network   |   {c.rif}   |   {c.rof}
          </text>
          <text x="735" y="182" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="600">Typical:</text>
          <text x="735" y="198" textAnchor="middle" fill="#102a4c" fontSize="9.8">{c.ex.split(',')[0]}</text>
        </svg>
      );
    }

    case 'osc-barkhausen':
    case 'osc-summary':
      return (
        <svg viewBox="0 0 820 220" className="w-full h-auto block" role="img" aria-label="Barkhausen oscillation loop and amplitude stability diagram">
          <rect x="20" y="12" width="780" height="196" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          {/* Three mini waveform panels */}
          {[
            { title: '|Aβ| < 1 (Decays)', x: 40, col: '#64748b', d: 'M 58 118 Q 74 68 90 118 T 122 118 Q 134 86 146 118 T 178 118 Q 188 102 198 118 T 232 118', note: 'Dies out to zero' },
            { title: '|Aβ| = 1 (Sustained)', x: 294, col: '#059669', d: 'M 312 118 Q 328 62 344 118 T 376 118 T 408 118 T 440 118 T 472 118', note: 'Pure sine wave (0° / 360°)' },
            { title: '|Aβ| > 1 (Grows)', x: 548, col: '#d97706', d: 'M 566 118 Q 578 104 590 118 Q 604 88 618 118 Q 634 64 650 118 Q 666 54 682 118 Q 698 52 714 118 Q 730 52 746 118', note: 'Startup → limited by rail/AGC' },
          ].map((p) => (
            <g key={p.title}>
              <rect x={p.x} y="30" width="232" height="158" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
              <text x={p.x + 116} y="52" textAnchor="middle" fill={p.col} fontSize="12" fontWeight="800">{p.title}</text>
              <line x1={p.x + 16} y1="118" x2={p.x + 216} y2="118" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 3" />
              <path d={p.d} fill="none" stroke={p.col} strokeWidth="2.8" />
              <text x={p.x + 116} y="172" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="600">{p.note}</text>
            </g>
          ))}
        </svg>
      );

    case 'osc-phase-shift':
      return (
        <svg viewBox="0 0 820 220" className="w-full h-auto block" role="img" aria-label="Three-stage RC phase-shift oscillator schematic">
          <rect x="20" y="12" width="780" height="196" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          {/* Inverting Amplifier */}
          <polygon points="100,62 100,142 184,102" fill="#eef3f9" stroke="#1e3a5f" strokeWidth="2.2" />
          <text x="128" y="96" fill="#102a4c" fontSize="12" fontWeight="800">−A</text>
          <text x="128" y="114" fill="#475569" fontSize="9.5">180° shift</text>
          {/* Output to 3 RC sections */}
          <line x1="184" y1="102" x2="250" y2="102" stroke="#102a4c" strokeWidth="2" />
          {[0, 1, 2].map((i) => {
            const cx = 266 + i * 160;
            return (
              <g key={i}>
                <line x1={cx - 10} y1="84" x2={cx - 10} y2="120" stroke="#059669" strokeWidth="3" />
                <line x1={cx + 2} y1="84" x2={cx + 2} y2="120" stroke="#059669" strokeWidth="3" />
                <text x={cx - 4} y="74" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C</text>
                <line x1={cx + 2} y1="102" x2={cx + 144} y2="102" stroke="#102a4c" strokeWidth="2" />
                <circle cx={cx + 68} cy="102" r="3.5" fill="#102a4c" />
                <line x1={cx + 68} y1="102" x2={cx + 68} y2="124" stroke="#1e293b" strokeWidth="1.8" />
                <rect x={cx + 58} y="124" width="20" height="36" rx="3" fill="#fff" stroke="#1e293b" strokeWidth="1.8" />
                <line x1={cx + 68} y1="160" x2={cx + 68} y2="178" stroke="#1e293b" strokeWidth="1.8" />
                <line x1={cx + 56} y1="178" x2={cx + 80} y2="178" stroke="#334155" strokeWidth="2" />
                <text x={cx + 88} y="146" fill="#102a4c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">R</text>
                <text x={cx + 30} y="196" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="600">Stage {i + 1} (60°)</text>
              </g>
            );
          })}
          {/* Feedback return */}
          <polyline points="730,102 760,102 760,40 72,40 72,102 100,102" fill="none" stroke="#4f46e5" strokeWidth="2" />
          <text x="416" y="34" textAnchor="middle" fill="#312e81" fontSize="11.5" fontWeight="700">Total Phase = 180° (Amp) + 180° (3×RC) = 360°   |   fo = 1/(2πRC√6)   |   |Av| ≥ 29</text>
        </svg>
      );

    case 'osc-wien':
      return (
        <svg viewBox="0 0 820 225" className="w-full h-auto block" role="img" aria-label="Wien-Bridge oscillator schematic with series RC and parallel RC branches">
          <rect x="20" y="12" width="780" height="201" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          {/* Op-Amp */}
          <polygon points="360,54 360,144 456,99" fill="#eef3f9" stroke="#1e3a5f" strokeWidth="2.4" />
          <text x="374" y="84" fill="#102a4c" fontSize="14" fontWeight="800">+</text>
          <text x="374" y="126" fill="#102a4c" fontSize="14" fontWeight="800">−</text>
          <text x="400" y="103" textAnchor="middle" fill="#1e3a5f" fontSize="11" fontWeight="700">Av = 3</text>
          {/* Output to right */}
          <line x1="456" y1="99" x2="720" y2="99" stroke="#102a4c" strokeWidth="2.2" />
          <text x="742" y="103" fill="#102a4c" fontSize="12" fontWeight="800" fontFamily="IBM Plex Mono, monospace">vo</text>
          {/* Series RC positive feedback branch */}
          <polyline points="620,99 620,40 130,40 130,80 164,80" fill="none" stroke="#059669" strokeWidth="2.2" />
          <rect x="164" y="70" width="44" height="20" rx="3" fill="#fff" stroke="#059669" strokeWidth="1.8" />
          <text x="186" y="63" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700">R</text>
          <line x1="208" y1="80" x2="244" y2="80" stroke="#059669" strokeWidth="2" />
          <line x1="244" y1="68" x2="244" y2="92" stroke="#059669" strokeWidth="2.8" />
          <line x1="254" y1="68" x2="254" y2="92" stroke="#059669" strokeWidth="2.8" />
          <text x="249" y="60" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700">C</text>
          <line x1="254" y1="80" x2="360" y2="80" stroke="#059669" strokeWidth="2.2" />
          {/* Parallel RC to GND */}
          <circle cx="306" cy="80" r="3.5" fill="#059669" />
          <line x1="306" y1="80" x2="306" y2="112" stroke="#059669" strokeWidth="1.8" />
          <line x1="276" y1="112" x2="336" y2="112" stroke="#059669" strokeWidth="1.8" />
          <rect x="266" y="112" width="20" height="34" rx="3" fill="#fff" stroke="#059669" strokeWidth="1.8" />
          <line x1="276" y1="146" x2="276" y2="164" stroke="#059669" strokeWidth="1.8" />
          <line x1="336" y1="112" x2="336" y2="126" stroke="#059669" strokeWidth="1.8" />
          <line x1="324" y1="126" x2="348" y2="126" stroke="#059669" strokeWidth="2.6" />
          <line x1="324" y1="136" x2="348" y2="136" stroke="#059669" strokeWidth="2.6" />
          <line x1="336" y1="136" x2="336" y2="164" stroke="#059669" strokeWidth="1.8" />
          <line x1="276" y1="164" x2="336" y2="164" stroke="#059669" strokeWidth="1.8" />
          <line x1="306" y1="164" x2="306" y2="180" stroke="#334155" strokeWidth="1.8" />
          <line x1="292" y1="180" x2="320" y2="180" stroke="#334155" strokeWidth="2" />
          <text x="255" y="133" textAnchor="end" fill="#065f46" fontSize="10.5" fontWeight="700">R</text>
          <text x="354" y="135" fill="#065f46" fontSize="10.5" fontWeight="700">C</text>
          {/* Negative feedback divider Rf, R1 */}
          <polyline points="620,99 620,174 522,174" fill="none" stroke="#1e3a5f" strokeWidth="2" />
          <rect x="466" y="164" width="56" height="20" rx="3" fill="#fff" stroke="#1e3a5f" strokeWidth="1.8" />
          <text x="494" y="158" textAnchor="middle" fill="#102a4c" fontSize="10.5" fontWeight="700">Rf = 2R1</text>
          <polyline points="466,174 398,174 398,120 360,120" fill="none" stroke="#1e3a5f" strokeWidth="2" />
          <text x="494" y="198" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="600">At fo = 1/(2πRC):  β = 1/3,  ∠β = 0°,  Gain = 1 + Rf/R1 = 3</text>
        </svg>
      );

    case 'osc-lc':
      return (
        <svg viewBox="0 0 820 225" className="w-full h-auto block" role="img" aria-label="Comparison of Hartley (split inductor L1 L2) and Colpitts (split capacitor C1 C2) resonant LC tanks">
          <rect x="20" y="12" width="376" height="201" rx="10" fill="#eef3f9" fillOpacity="0.65" stroke="#94a3b8" strokeWidth="1.4" />
          <text x="208" y="36" textAnchor="middle" fill="#102a4c" fontSize="13" fontWeight="800">Hartley Oscillator (Tapped L1 + L2)</text>
          <rect x="92" y="64" width="232" height="104" rx="8" fill="#ffffff" stroke="#1e3a5f" strokeWidth="2" />
          <text x="148" y="102" textAnchor="middle" fill="#102a4c" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">L1</text>
          <circle cx="208" cy="116" r="4" fill="#d97706" />
          <text x="208" y="138" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="700">Tap (GND)</text>
          <text x="268" y="102" textAnchor="middle" fill="#102a4c" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">L2</text>
          <text x="208" y="80" textAnchor="middle" fill="#059669" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">C (parallel tank)</text>
          <text x="208" y="192" textAnchor="middle" fill="#1e293b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">fo = 1/(2π√((L1+L2)C))   |   |A| ≥ L1/L2</text>

          <rect x="424" y="12" width="376" height="201" rx="10" fill="#ecfdf5" fillOpacity="0.65" stroke="#6ee7b7" strokeWidth="1.4" />
          <text x="612" y="36" textAnchor="middle" fill="#065f46" fontSize="13" fontWeight="800">Colpitts Oscillator (Tapped C1, C2)</text>
          <rect x="496" y="64" width="232" height="104" rx="8" fill="#ffffff" stroke="#059669" strokeWidth="2" />
          <text x="552" y="102" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">C1</text>
          <circle cx="612" cy="116" r="4" fill="#d97706" />
          <text x="612" y="138" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="700">Tap (GND)</text>
          <text x="672" y="102" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="800" fontFamily="IBM Plex Mono, monospace">C2</text>
          <text x="612" y="80" textAnchor="middle" fill="#1e3a5f" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">L (parallel tank)</text>
          <text x="612" y="192" textAnchor="middle" fill="#064e3b" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Ceq = C1C2/(C1+C2)   |   |A| ≥ C2/C1</text>
        </svg>
      );

    case 'osc-relaxation':
      return (
        <svg viewBox="0 0 820 220" className="w-full h-auto block" role="img" aria-label="Relaxation oscillator capacitor exponential charge-discharge curve and square wave output">
          <rect x="20" y="12" width="780" height="196" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="70" y1="168" x2="760" y2="168" stroke="#64748b" strokeWidth="1.4" />
          <line x1="70" y1="36" x2="70" y2="168" stroke="#64748b" strokeWidth="1.4" />
          {/* Threshold lines */}
          <line x1="70" y1="68" x2="760" y2="68" stroke="#d97706" strokeWidth="1.2" strokeDasharray="5 4" />
          <text x="64" y="72" textAnchor="end" fill="#b45309" fontSize="10.5" fontWeight="700">+βVsat</text>
          <line x1="70" y1="138" x2="760" y2="138" stroke="#d97706" strokeWidth="1.2" strokeDasharray="5 4" />
          <text x="64" y="142" textAnchor="end" fill="#b45309" fontSize="10.5" fontWeight="700">−βVsat</text>
          {/* Output square wave */}
          <polyline points="70,52 240,52 240,154 410,154 410,52 580,52 580,154 750,154" fill="none" stroke="#1e3a5f" strokeWidth="2.4" strokeOpacity="0.45" />
          {/* Capacitor exponential charge/discharge */}
          <path d="M 70 138 Q 130 82 240 68 Q 300 124 410 138 Q 470 82 580 68 Q 640 124 750 138" fill="none" stroke="#059669" strokeWidth="3.2" />
          <text x="410" y="190" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            T = 2RC · ln[(1 + β)/(1 − β)]   —   Square vo (navy) &amp; RC ramp vc (green)
          </text>
        </svg>
      );

    case 'osc-crystal':
      return (
        <svg viewBox="0 0 820 220" className="w-full h-auto block" role="img" aria-label="Piezoelectric quartz crystal equivalent circuit and reactance versus frequency showing fs and fp">
          <rect x="20" y="12" width="370" height="196" rx="10" fill="#eef3f9" fillOpacity="0.65" stroke="#94a3b8" strokeWidth="1.4" />
          <text x="205" y="34" textAnchor="middle" fill="#102a4c" fontSize="12.5" fontWeight="800">Quartz Crystal Equivalent Circuit</text>
          <line x1="56" y1="112" x2="108" y2="112" stroke="#102a4c" strokeWidth="2" />
          <line x1="108" y1="74" x2="108" y2="152" stroke="#102a4c" strokeWidth="2" />
          {/* Series RLC motional arm */}
          <line x1="108" y1="74" x2="300" y2="74" stroke="#1e3a5f" strokeWidth="2" />
          <rect x="122" y="64" width="44" height="20" rx="3" fill="#fff" stroke="#1e3a5f" strokeWidth="1.8" />
          <text x="144" y="57" textAnchor="middle" fill="#102a4c" fontSize="10.5" fontWeight="700">R</text>
          <rect x="182" y="64" width="44" height="20" rx="3" fill="#fff" stroke="#1e3a5f" strokeWidth="1.8" />
          <text x="204" y="57" textAnchor="middle" fill="#102a4c" fontSize="10.5" fontWeight="700">L (huge)</text>
          <rect x="242" y="64" width="44" height="20" rx="3" fill="#fff" stroke="#1e3a5f" strokeWidth="1.8" />
          <text x="264" y="57" textAnchor="middle" fill="#102a4c" fontSize="10.5" fontWeight="700">Cs</text>
          {/* Parallel holder cap Cp */}
          <line x1="108" y1="152" x2="300" y2="152" stroke="#059669" strokeWidth="2" />
          <rect x="180" y="140" width="48" height="24" rx="4" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
          <text x="204" y="156" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700">Cp</text>
          <line x1="300" y1="74" x2="300" y2="152" stroke="#102a4c" strokeWidth="2" />
          <line x1="300" y1="112" x2="352" y2="112" stroke="#102a4c" strokeWidth="2" />
          <text x="205" y="190" textAnchor="middle" fill="#334155" fontSize="10.5" fontWeight="600">Q ≈ 10⁴ – 10⁶  (ultra-low drift, ppm)</text>

          <rect x="414" y="12" width="386" height="196" rx="10" fill="#ecfdf5" fillOpacity="0.55" stroke="#6ee7b7" strokeWidth="1.4" />
          <text x="607" y="34" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="800">Reactance X(f): Narrow Inductive Band</text>
          <line x1="454" y1="114" x2="770" y2="114" stroke="#64748b" strokeWidth="1.4" />
          <line x1="454" y1="48" x2="454" y2="180" stroke="#64748b" strokeWidth="1.4" />
          {/* Highlight inductive band fs..fp */}
          <rect x="576" y="48" width="60" height="130" fill="#fef3c7" fillOpacity="0.7" />
          <path d="M 464 166 Q 550 154 576 114 Q 604 68 636 52" fill="none" stroke="#059669" strokeWidth="2.8" />
          <path d="M 642 174 Q 680 144 762 126" fill="none" stroke="#1e3a5f" strokeWidth="2.4" />
          <text x="576" y="132" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="700">fs</text>
          <text x="636" y="132" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="700">fp</text>
          <text x="606" y="196" textAnchor="middle" fill="#064e3b" fontSize="10.5" fontWeight="700">Inductive ONLY between fs and fp → locked fo</text>
        </svg>
      );

    case 'pa-classes':
      return (
        <svg viewBox="0 0 820 220" className="w-full h-auto block" role="img" aria-label="Comparison of conduction angles for Class A (360°), Class AB (180°-360°), Class B (180°), and Class C (<180°)">
          <rect x="20" y="12" width="780" height="196" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          {[
            { name: 'Class A', angle: '360°', eff: '25% / 50%', x: 38, col: '#1e3a5f', d: 'M 54 118 Q 84 62 114 118 T 174 118' },
            { name: 'Class AB', angle: '180°–360°', eff: '50%–78%', x: 228, col: '#4f46e5', d: 'M 244 128 Q 278 62 312 128 L 364 128' },
            { name: 'Class B', angle: '180°', eff: '78.5% max', x: 418, col: '#059669', d: 'M 434 128 Q 464 62 494 128 L 554 128' },
            { name: 'Class C', angle: '< 180°', eff: '> 85% RF', x: 608, col: '#d97706', d: 'M 624 128 L 656 128 Q 674 62 692 128 L 744 128' },
          ].map((c) => (
            <g key={c.name}>
              <rect x={c.x} y="30" width="174" height="158" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
              <text x={c.x + 87} y="54" textAnchor="middle" fill={c.col} fontSize="13" fontWeight="800">{c.name}</text>
              <line x1={c.x + 14} y1="128" x2={c.x + 160} y2="128" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 3" />
              <path d={c.d} fill="none" stroke={c.col} strokeWidth="3" />
              <text x={c.x + 87} y="154" textAnchor="middle" fill="#102a4c" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">θ = {c.angle}</text>
              <text x={c.x + 87} y="172" textAnchor="middle" fill="#475569" fontSize="10.5">ηmax: {c.eff}</text>
            </g>
          ))}
        </svg>
      );

    case 'pa-class-a':
      return (
        <svg viewBox="0 0 820 225" className="w-full h-auto block" role="img" aria-label="Class A DC load line showing Q-point centered for maximum symmetrical swing and series-fed vs transformer-coupled efficiency">
          <rect x="20" y="12" width="380" height="201" rx="10" fill="#eef3f9" fillOpacity="0.6" stroke="#94a3b8" strokeWidth="1.4" />
          <text x="210" y="36" textAnchor="middle" fill="#102a4c" fontSize="12.5" fontWeight="800">Series-Fed Load Line (ηmax = 25%)</text>
          <line x1="68" y1="168" x2="360" y2="168" stroke="#475569" strokeWidth="1.5" />
          <line x1="68" y1="52" x2="68" y2="168" stroke="#475569" strokeWidth="1.5" />
          <line x1="68" y1="68" x2="340" y2="168" stroke="#1e3a5f" strokeWidth="2.8" />
          <circle cx="204" cy="118" r="6" fill="#059669" />
          <text x="220" y="114" fill="#065f46" fontSize="11" fontWeight="700">Q (VCC/2, ICQ)</text>
          <text x="340" y="185" textAnchor="middle" fill="#334155" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">VCC</text>
          <text x="58" y="72" textAnchor="end" fill="#334155" fontSize="10" fontFamily="IBM Plex Mono, monospace">VCC/RL</text>
          <text x="210" y="198" textAnchor="middle" fill="#1e293b" fontSize="10.5" fontWeight="600">DC power flows in RL continuously</text>

          <rect x="420" y="12" width="380" height="201" rx="10" fill="#ecfdf5" fillOpacity="0.6" stroke="#6ee7b7" strokeWidth="1.4" />
          <text x="610" y="36" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="800">Transformer-Coupled (ηmax = 50%)</text>
          <line x1="468" y1="168" x2="760" y2="168" stroke="#475569" strokeWidth="1.5" />
          <line x1="468" y1="52" x2="468" y2="168" stroke="#475569" strokeWidth="1.5" />
          {/* Vertical DC load line at VCC */}
          <line x1="600" y1="54" x2="600" y2="168" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" />
          {/* AC load line spanning 0 to 2VCC */}
          <line x1="468" y1="68" x2="732" y2="168" stroke="#059669" strokeWidth="2.8" />
          <circle cx="600" cy="118" r="6" fill="#1e3a5f" />
          <text x="614" y="114" fill="#102a4c" fontSize="11" fontWeight="700">Q (VCC, ICQ)</text>
          <text x="600" y="185" textAnchor="middle" fill="#334155" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">VCC</text>
          <text x="732" y="185" textAnchor="middle" fill="#065f46" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">2VCC</text>
          <text x="610" y="198" textAnchor="middle" fill="#064e3b" fontSize="10.5" fontWeight="600">Peak swing doubles to ±VCC</text>
        </svg>
      );

    case 'pa-d2':
      return (
        <svg viewBox="0 0 820 215" className="w-full h-auto block" role="img" aria-label="Three-point waveform asymmetry illustrating Imax, IQ, and Imin for second harmonic distortion D2">
          <rect x="20" y="12" width="780" height="191" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="80" y1="116" x2="740" y2="116" stroke="#64748b" strokeWidth="1.4" strokeDasharray="5 4" />
          <text x="72" y="120" textAnchor="end" fill="#475569" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">IQ</text>
          {/* Asymmetric distorted wave: tall positive peak, compressed negative trough */}
          <path d="M 80 116 C 140 24, 220 24, 280 116 C 340 162, 420 162, 480 116 C 540 24, 620 24, 680 116" fill="none" stroke="#be123c" strokeWidth="3.2" />
          <line x1="180" y1="47" x2="180" y2="116" stroke="#1e3a5f" strokeWidth="1.4" strokeDasharray="3 3" />
          <text x="180" y="38" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Imax (tall peak)</text>
          <line x1="380" y1="116" x2="380" y2="151" stroke="#059669" strokeWidth="1.4" strokeDasharray="3 3" />
          <text x="380" y="168" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">Imin (compressed trough)</text>
          <text x="410" y="191" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            D2 = [ ½(Imax + Imin) − IQ ] / (Imax − Imin) × 100%   (Push-pull cancels all even harmonics!)
          </text>
        </svg>
      );

    case 'pa-class-b':
    case 'pa-class-ab': {
      const isAb = diagramId === 'pa-class-ab';
      return (
        <svg viewBox="0 0 820 220" className="w-full h-auto block" role="img" aria-label={isAb ? 'Class AB complementary symmetry with diode bias eliminating crossover distortion' : 'Class B complementary NPN PNP push-pull showing dead-zone crossover distortion'}>
          <rect x="20" y="12" width="380" height="196" rx="10" fill="#eef3f9" fillOpacity="0.6" stroke="#94a3b8" strokeWidth="1.4" />
          <text x="210" y="34" textAnchor="middle" fill="#102a4c" fontSize="12.5" fontWeight="800">{isAb ? 'Class AB Diode-Biased Pair' : 'Class B Complementary Pair'}</text>
          <rect x="160" y="54" width="100" height="38" rx="6" fill="#fff" stroke="#1e3a5f" strokeWidth="2" />
          <text x="210" y="77" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700">Q1 (NPN) +VCC</text>
          {isAb ? (
            <>
              <rect x="172" y="96" width="76" height="28" rx="5" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
              <text x="210" y="114" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700">D1 + D2 (VBB)</text>
            </>
          ) : (
            <line x1="210" y1="92" x2="210" y2="128" stroke="#1e3a5f" strokeWidth="2" />
          )}
          <rect x="160" y="128" width="100" height="38" rx="6" fill="#fff" stroke="#1e3a5f" strokeWidth="2" />
          <text x="210" y="151" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700">Q2 (PNP) −VCC</text>
          <line x1="260" y1="110" x2="352" y2="110" stroke="#059669" strokeWidth="2.4" />
          <text x="352" y="100" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700">RL</text>
          <text x="210" y="190" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="600">{isAb ? 'Small quiescent bias kills ±0.7 V dead zone' : 'ηmax = π/4 ≈ 78.5% (no DC bias current)'}</text>

          <rect x="420" y="12" width="380" height="196" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
          <text x="610" y="34" textAnchor="middle" fill={isAb ? '#065f46' : '#be123c'} fontSize="12.5" fontWeight="800">{isAb ? 'Clean Zero-Crossing (Class AB)' : 'Crossover Dead Zone (Class B)'}</text>
          <line x1="454" y1="112" x2="766" y2="112" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
          {isAb ? (
            <path d="M 454 112 Q 518 44 582 112 T 710 112 T 766 78" fill="none" stroke="#059669" strokeWidth="3.2" />
          ) : (
            <path d="M 454 112 L 474 112 Q 518 46 562 112 L 602 112 Q 646 178 690 112 L 730 112 Q 748 78 766 76" fill="none" stroke="#e11d48" strokeWidth="3.2" />
          )}
          <text x="610" y="190" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="600">
            {isAb ? 'Smooth handoff between Q1 and Q2' : 'Flat notch at |vin| < 0.7 V causes harsh odd harmonics'}
          </text>
        </svg>
      );
    }

    case 'pa-class-c':
      return (
        <svg viewBox="0 0 820 215" className="w-full h-auto block" role="img" aria-label="Class C current pulses feeding a parallel LC tank that reconstructs a clean RF sine wave">
          <rect x="20" y="12" width="780" height="191" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          <rect x="44" y="42" width="220" height="128" rx="8" fill="#fffbeb" stroke="#d97706" strokeWidth="1.8" />
          <text x="154" y="64" textAnchor="middle" fill="#92400e" fontSize="11.5" fontWeight="800">Collector Current Pulses</text>
          <path d="M 62 146 L 88 146 Q 100 84 112 146 L 160 146 Q 172 84 184 146 L 246 146" fill="none" stroke="#d97706" strokeWidth="3" />
          <text x="154" y="162" textAnchor="middle" fill="#92400e" fontSize="10">Conduction θ &lt; 180°</text>
          <text x="298" y="112" textAnchor="middle" fill="#102a4c" fontSize="22" fontWeight="800">→</text>
          <rect x="330" y="42" width="170" height="128" rx="8" fill="#eef3f9" stroke="#1e3a5f" strokeWidth="2" />
          <text x="415" y="96" textAnchor="middle" fill="#102a4c" fontSize="13" fontWeight="800">High-Q LC Tank</text>
          <text x="415" y="118" textAnchor="middle" fill="#1e3a5f" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">fo = 1/(2π√LC)</text>
          <text x="415" y="138" textAnchor="middle" fill="#475569" fontSize="10">Filters harmonics</text>
          <text x="534" y="112" textAnchor="middle" fill="#102a4c" fontSize="22" fontWeight="800">→</text>
          <rect x="566" y="42" width="210" height="128" rx="8" fill="#ecfdf5" stroke="#059669" strokeWidth="1.8" />
          <text x="671" y="64" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="800">Pure RF Sine Output</text>
          <path d="M 584 114 Q 608 66 632 114 T 680 114 T 728 114 T 764 114" fill="none" stroke="#059669" strokeWidth="3" />
          <text x="671" y="162" textAnchor="middle" fill="#065f46" fontSize="10">Efficiency η &gt; 85%</text>
        </svg>
      );

    case 'pa-bjt':
    case 'pa-mosfet': {
      const isMos = diagramId === 'pa-mosfet';
      return (
        <svg viewBox="0 0 820 215" className="w-full h-auto block" role="img" aria-label={isMos ? 'Power MOSFET vertical conduction advantages and thermal resistance model' : 'Power BJT safe operating area and thermal resistance stack'}>
          <rect x="20" y="12" width="440" height="191" rx="10" fill="#eef3f9" fillOpacity="0.6" stroke="#94a3b8" strokeWidth="1.4" />
          <text x="240" y="34" textAnchor="middle" fill="#102a4c" fontSize="12.5" fontWeight="800">Thermal Resistance Network (Analog of Ohm’s Law)</text>
          <text x="68" y="104" textAnchor="middle" fill="#be123c" fontSize="12" fontWeight="800">TJ</text>
          <line x1="84" y1="100" x2="112" y2="100" stroke="#1e293b" strokeWidth="2" />
          <rect x="112" y="84" width="68" height="32" rx="4" fill="#fff" stroke="#1e3a5f" strokeWidth="1.8" />
          <text x="146" y="104" textAnchor="middle" fill="#102a4c" fontSize="11" fontWeight="700">θJC</text>
          <line x1="180" y1="100" x2="206" y2="100" stroke="#1e293b" strokeWidth="2" />
          <text x="193" y="80" textAnchor="middle" fill="#475569" fontSize="9.5">Case</text>
          <rect x="206" y="84" width="68" height="32" rx="4" fill="#fff" stroke="#059669" strokeWidth="1.8" />
          <text x="240" y="104" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700">θCS</text>
          <line x1="274" y1="100" x2="300" y2="100" stroke="#1e293b" strokeWidth="2" />
          <text x="287" y="80" textAnchor="middle" fill="#475569" fontSize="9.5">Sink</text>
          <rect x="300" y="84" width="68" height="32" rx="4" fill="#fff" stroke="#d97706" strokeWidth="1.8" />
          <text x="334" y="104" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="700">θSA</text>
          <line x1="368" y1="100" x2="394" y2="100" stroke="#1e293b" strokeWidth="2" />
          <text x="412" y="104" textAnchor="middle" fill="#334155" fontSize="12" fontWeight="800">TA</text>
          <text x="240" y="156" textAnchor="middle" fill="#102a4c" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">TJ − TA = PD · (θJC + θCS + θSA)</text>

          <rect x="480" y="12" width="320" height="191" rx="10" fill={isMos ? '#ecfdf5' : '#fffbeb'} stroke={isMos ? '#6ee7b7' : '#fcd34d'} strokeWidth="1.4" />
          <text x="640" y="34" textAnchor="middle" fill={isMos ? '#065f46' : '#92400e'} fontSize="12.5" fontWeight="800">
            {isMos ? 'Power MOSFET (VMOS / DMOS)' : 'Power BJT Characteristics'}
          </text>
          <text x="502" y="72" fill="#1e293b" fontSize="11.5" fontWeight="600">• {isMos ? 'Voltage-driven (tiny gate current)' : 'Current-driven (low β ≈ 10–50)'}</text>
          <text x="502" y="98" fill="#1e293b" fontSize="11.5" fontWeight="600">• {isMos ? 'Positive TempCo of RDS(on)' : 'Negative TempCo of VBE'}</text>
          <text x="502" y="124" fill="#1e293b" fontSize="11.5" fontWeight="600">• {isMos ? 'NO thermal runaway / easy parallel' : 'Risk of thermal runaway & 2nd breakdown'}</text>
          <text x="502" y="150" fill="#1e293b" fontSize="11.5" fontWeight="600">• {isMos ? 'Fast switching (no storage time)' : 'Slower turn-off (minority carriers)'}</text>
        </svg>
      );
    }

    case 'ta-intro':
    case 'ta-single':
    case 'ta-double':
    case 'ta-stagger':
      return (
        <svg viewBox="0 0 820 225" className="w-full h-auto block" role="img" aria-label="Tuned RF amplifier selectivity curves showing single-tuned resonance, double-tuned critical/over-coupling, and stagger-tuned flat passband">
          <rect x="20" y="12" width="780" height="201" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          <line x1="74" y1="176" x2="754" y2="176" stroke="#475569" strokeWidth="1.5" />
          <line x1="74" y1="36" x2="74" y2="176" stroke="#475569" strokeWidth="1.5" />
          <line x1="414" y1="40" x2="414" y2="176" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
          {/* Single tuned peak */}
          <path d="M 180 174 C 310 170, 368 48, 414 48 C 460 48, 518 170, 648 174" fill="none" stroke="#1e3a5f" strokeWidth="2.8" />
          {/* Double-tuned over-coupled double hump */}
          {(diagramId === 'ta-double' || diagramId === 'ta-intro') && (
            <path d="M 150 174 C 240 162, 290 62, 336 62 C 378 62, 392 98, 414 98 C 436 98, 450 62, 492 62 C 538 62, 588 162, 678 174" fill="none" stroke="#d97706" strokeWidth="2.6" strokeDasharray="6 3" />
          )}
          {/* Stagger / critically coupled flat-top */}
          {(diagramId === 'ta-stagger' || diagramId === 'ta-double' || diagramId === 'ta-intro') && (
            <path d="M 190 174 C 276 164, 300 72, 356 70 L 472 70 C 528 72, 552 164, 638 174" fill="none" stroke="#059669" strokeWidth="3" />
          )}
          <text x="414" y="194" textAnchor="middle" fill="#102a4c" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            Center Frequency fr = 1/(2π√LC)   |   Single (navy) · Flat/Critical (green) · Over-coupled (amber)
          </text>
          <text x="64" y="54" textAnchor="end" fill="#475569" fontSize="10.5">|Av|</text>
        </svg>
      );

    case 'mv-bistable':
    case 'mv-monostable':
    case 'mv-astable': {
      const mInfo = {
        'mv-bistable': { title: 'Bistable Multivibrator (2 Stable States — Flip-Flop)', note: 'DC cross-coupled R1, R2 · Stores 1 bit until triggered', wave: 'M 72 150 L 210 150 L 210 64 L 460 64 L 460 150 L 660 150 L 660 64 L 748 64' },
        'mv-monostable': { title: 'Monostable Multivibrator (1 Stable, 1 Quasi-Stable — One-Shot)', note: '1 RC timing pair · Output pulse width Tp ≈ 0.693 · R · C', wave: 'M 72 150 L 220 150 L 220 64 L 410 64 L 410 150 L 580 150 L 580 64 L 700 64 L 700 150 L 748 150' },
        'mv-astable': { title: 'Astable Multivibrator (0 Stable States — Free-Running)', note: '2 RC timing pairs · Period T ≈ 0.693(R1C1 + R2C2)', wave: 'M 72 150 L 170 150 L 170 64 L 300 64 L 300 150 L 430 150 L 430 64 L 560 64 L 560 150 L 690 150 L 690 64 L 748 64' },
      }[diagramId];
      return (
        <svg viewBox="0 0 820 215" className="w-full h-auto block" role="img" aria-label={mInfo.title}>
          <rect x="20" y="12" width="780" height="191" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          <text x="410" y="34" textAnchor="middle" fill="#102a4c" fontSize="13" fontWeight="800">{mInfo.title}</text>
          <line x1="72" y1="150" x2="748" y2="150" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 3" />
          <path d={mInfo.wave} fill="none" stroke="#1e3a5f" strokeWidth="3.2" />
          <text x="64" y="68" textAnchor="end" fill="#102a4c" fontSize="10.5" fontWeight="700">VCC</text>
          <text x="64" y="154" textAnchor="end" fill="#475569" fontSize="10.5" fontWeight="700">0 V</text>
          <text x="410" y="186" textAnchor="middle" fill="#065f46" fontSize="11.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{mInfo.note}</text>
        </svg>
      );
    }

    case 'mv-schmitt':
      return (
        <svg viewBox="0 0 820 220" className="w-full h-auto block" role="img" aria-label="Schmitt trigger hysteresis transfer curve showing VUTP, VLTP, and noise-immune hysteresis width VH">
          <rect x="20" y="12" width="380" height="196" rx="10" fill="#eef3f9" fillOpacity="0.6" stroke="#94a3b8" strokeWidth="1.4" />
          <text x="210" y="34" textAnchor="middle" fill="#102a4c" fontSize="12.5" fontWeight="800">Hysteresis Loop (vo vs. vin)</text>
          <line x1="68" y1="156" x2="364" y2="156" stroke="#475569" strokeWidth="1.4" />
          <line x1="68" y1="52" x2="68" y2="156" stroke="#475569" strokeWidth="1.4" />
          <path d="M 88 148 L 266 148 L 266 66 L 348 66" fill="none" stroke="#1e3a5f" strokeWidth="2.8" />
          <path d="M 348 66 L 166 66 L 166 148 L 88 148" fill="none" stroke="#059669" strokeWidth="2.8" strokeDasharray="6 3" />
          <text x="166" y="174" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700">VLTP</text>
          <text x="266" y="174" textAnchor="middle" fill="#102a4c" fontSize="11" fontWeight="700">VUTP</text>
          <text x="216" y="110" textAnchor="middle" fill="#b45309" fontSize="11" fontWeight="800">VH = VUTP − VLTP</text>

          <rect x="420" y="12" width="380" height="196" rx="10" fill="#ecfdf5" fillOpacity="0.55" stroke="#6ee7b7" strokeWidth="1.4" />
          <text x="610" y="34" textAnchor="middle" fill="#065f46" fontSize="12.5" fontWeight="800">Noisy Sine → Clean Square Wave</text>
          <line x1="454" y1="108" x2="766" y2="108" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 3" />
          <path d="M 454 114 Q 510 56 566 112 T 678 112 T 766 84" fill="none" stroke="#d97706" strokeWidth="2" />
          <polyline points="454,146 530,146 530,66 640,66 640,146 746,146" fill="none" stroke="#1e3a5f" strokeWidth="3" />
          <text x="610" y="186" textAnchor="middle" fill="#334155" fontSize="10.5" fontWeight="600">Shared RE gives regenerative switching &amp; noise immunity</text>
        </svg>
      );
  }
};
