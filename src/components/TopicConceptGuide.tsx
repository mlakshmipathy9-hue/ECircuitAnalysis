import React from 'react';
import { BookOpenText, Layers, Lightbulb } from 'lucide-react';
import { CONCEPT_GUIDES, ConceptGuideDiagramId } from '../data/conceptGuides';
import { MathFormula, RichMathText, renderSvgNotation } from './MathFormula';

interface TopicConceptGuideProps {
  topicId: string;
  topicTitle: string;
  isTopicImplemented: boolean;
  onSwitchToStudio: () => void;
}

const ConceptGuideDiagram: React.FC<{ diagramId: ConceptGuideDiagramId }> = ({
  diagramId,
}) => {
  if (diagramId === 'amplifier-block') {
    return (
      <div className="rounded-xl bg-slate-50/80 border border-slate-200 p-4">
        <svg
          viewBox="0 0 640 165"
          className="w-full max-w-2xl mx-auto h-auto block"
          role="img"
          aria-label="Block diagram of an electronic amplifier showing weak AC input, DC power supply, active amplifier block, and amplified AC output to load"
        >
          {/* DC Power Supply at top */}
          <rect
            x="252"
            y="8"
            width="136"
            height="34"
            rx="7"
            fill="#fef3c7"
            stroke="#f59e0b"
            strokeWidth="1.5"
          />
          <text
            x="320"
            y="29"
            textAnchor="middle"
            fill="#92400e"
            fontSize="11.5"
            fontWeight="700"
          >
            DC Supply ({renderSvgNotation('VCC', 11.5)})
          </text>
          <line x1="320" y1="42" x2="320" y2="68" stroke="#d97706" strokeWidth="2" />
          <polygon points="315,62 325,62 320,70" fill="#d97706" />

          {/* Weak AC Input box */}
          <rect
            x="16"
            y="72"
            width="148"
            height="64"
            rx="8"
            fill="#ffffff"
            stroke="#cbd5e1"
            strokeWidth="1.5"
          />
          <text x="90" y="92" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="700">
            Weak Input ({renderSvgNotation('vi(t)', 11)})
          </text>
          <path
            d="M 42 116 Q 66 104 90 116 T 138 116"
            fill="none"
            stroke="#4f46e5"
            strokeWidth="2"
          />

          {/* Input arrow */}
          <line x1="164" y1="104" x2="230" y2="104" stroke="#475569" strokeWidth="2" />
          <polygon points="224,99 224,109 233,104" fill="#475569" />

          {/* Amplifier triangle symbol */}
          <polygon
            points="236,64 236,144 396,104"
            fill="#eef2ff"
            stroke="#4f46e5"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <text x="292" y="101" textAnchor="middle" fill="#312e81" fontSize="12.5" fontWeight="700">
            Amplifier
          </text>
          <text x="292" y="118" textAnchor="middle" fill="#4338ca" fontSize="10.5" fontWeight="600">
            Gain {renderSvgNotation('Av', 10.5)}
          </text>

          {/* Output arrow */}
          <line x1="396" y1="104" x2="466" y2="104" stroke="#475569" strokeWidth="2" />
          <polygon points="460,99 460,109 469,104" fill="#475569" />

          {/* Amplified Output box */}
          <rect
            x="472"
            y="64"
            width="152"
            height="80"
            rx="8"
            fill="#ecfdf5"
            stroke="#6ee7b7"
            strokeWidth="1.5"
          />
          <text x="548" y="83" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700">
            Strong Output ({renderSvgNotation('vo(t)', 11)})
          </text>
          <path
            d="M 496 114 Q 522 86 548 114 T 600 114"
            fill="none"
            stroke="#059669"
            strokeWidth="2.6"
          />
          <text x="548" y="137" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="600">
            Delivered to Load ({renderSvgNotation('RL', 9.5)})
          </text>
        </svg>
      </div>
    );
  }

  if (diagramId === 'amplification-wave') {
    return (
      <div className="rounded-xl bg-slate-50/80 border border-slate-200 p-4">
        <svg
          viewBox="0 0 640 156"
          className="w-full max-w-2xl mx-auto h-auto block"
          role="img"
          aria-label="Waveform diagram showing small input sine wave scaled cleanly into a large output sine wave with identical shape and frequency"
        >
          {/* Baseline */}
          <line x1="28" y1="84" x2="612" y2="84" stroke="#cbd5e1" strokeWidth="1.3" strokeDasharray="4 4" />
          <line x1="42" y1="20" x2="42" y2="144" stroke="#64748b" strokeWidth="1.5" />

          {/* Small Input wave */}
          <path
            d="M 42 84 Q 108 64 174 84 T 306 84 T 438 84 T 570 84"
            fill="none"
            stroke="#6366f1"
            strokeWidth="2.2"
            strokeDasharray="6 4"
          />
          {/* Scaled Output wave */}
          <path
            d="M 42 84 Q 108 22 174 84 T 306 84 T 438 84 T 570 84"
            fill="none"
            stroke="#059669"
            strokeWidth="3"
          />

          {/* Amplitude callout arrows */}
          <line x1="108" y1="84" x2="108" y2="53" stroke="#059669" strokeWidth="1.5" />
          <text x="118" y="42" fill="#047857" fontSize="11" fontWeight="700">
            Output {renderSvgNotation('vo(t) = Av · vi(t)', 11)} (Same Shape &amp; Frequency)
          </text>
          <text x="118" y="106" fill="#4f46e5" fontSize="11" fontWeight="700">
            Input {renderSvgNotation('vi(t)', 11)} (Small Amplitude)
          </text>
          <text x="610" y="99" textAnchor="end" fill="#475569" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
            Time (t) →
          </text>
        </svg>
      </div>
    );
  }

  if (diagramId === 'frequency-response') {
    return (
      <div className="rounded-xl bg-slate-50/80 border border-slate-200 p-4">
        <svg
          viewBox="0 0 640 206"
          className="w-full max-w-2xl mx-auto h-auto block"
          role="img"
          aria-label="Amplifier frequency response curve showing low-frequency roll-off below fL, flat midband gain Avmid, and high-frequency roll-off above fH"
        >
          {/* Midband highlight zone */}
          <rect x="176" y="28" width="280" height="140" fill="#eef2ff" opacity="0.65" />
          <text x="316" y="46" textAnchor="middle" fill="#4338ca" fontSize="11" fontWeight="700">
            MIDBAND (FLAT GAIN {renderSvgNotation('Avmid', 11)})
          </text>
          <text x="112" y="46" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="700">
            Low-Freq Roll-Off
          </text>
          <text x="536" y="46" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="700">
            High-Freq Roll-Off
          </text>

          {/* Axes */}
          <line x1="54" y1="168" x2="608" y2="168" stroke="#334155" strokeWidth="1.8" />
          <line x1="54" y1="22" x2="54" y2="168" stroke="#334155" strokeWidth="1.8" />

          {/* -3 dB dashed reference */}
          <line x1="54" y1="84" x2="480" y2="84" stroke="#dc2626" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="60" y="79" fill="#b91c1c" fontSize="10" fontWeight="700">
            −3 dB (0.707 · {renderSvgNotation('Avmid', 10)})
          </text>

          {/* Cutoff vertical drop lines */}
          <line x1="176" y1="84" x2="176" y2="168" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="4 3" />
          <line x1="456" y1="84" x2="456" y2="168" stroke="#dc2626" strokeWidth="1.3" strokeDasharray="4 3" />

          {/* Bandwidth bracket */}
          <line x1="182" y1="148" x2="450" y2="148" stroke="#0f766e" strokeWidth="2" />
          <polygon points="186,143 186,153 177,148" fill="#0f766e" />
          <polygon points="446,143 446,153 455,148" fill="#0f766e" />
          <text x="316" y="142" textAnchor="middle" fill="#0f766e" fontSize="11" fontWeight="700">
            Bandwidth ({renderSvgNotation('BW = fH − fL', 11)})
          </text>

          {/* Magnitude gain curve */}
          <path
            d="M 68 164 C 118 150, 146 96, 176 84 C 202 72, 224 66, 250 66 L 382 66 C 408 66, 430 72, 456 84 C 486 96, 514 148, 578 164"
            fill="none"
            stroke="#4f46e5"
            strokeWidth="3"
          />

          {/* Cutoff dots */}
          <circle cx="176" cy="84" r="4.5" fill="#dc2626" />
          <circle cx="456" cy="84" r="4.5" fill="#dc2626" />

          {/* Axis labels */}
          <text x="176" y="186" textAnchor="middle" fill="#b91c1c" fontSize="11.5" fontWeight="700">
            {renderSvgNotation('fL', 11.5)}
          </text>
          <text x="456" y="186" textAnchor="middle" fill="#b91c1c" fontSize="11.5" fontWeight="700">
            {renderSvgNotation('fH', 11.5)}
          </text>
          <text x="606" y="186" textAnchor="end" fill="#475569" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
            Frequency f (log scale) →
          </text>
          <text
            x="22"
            y="98"
            textAnchor="middle"
            fill="#334155"
            fontSize="11"
            fontWeight="700"
            transform="rotate(-90 22 98)"
          >
            Gain |{renderSvgNotation('Av', 11)}| (dB)
          </text>
        </svg>
      </div>
    );
  }

  if (diagramId === 'impedance-matching') {
    const x0 = 394;
    const plotW = 256; // r = 0..4 => 64px per unit
    const yBot = 178;
    const plotH = 114; // yTop = 64
    const pts: string[] = [];
    for (let i = 0; i <= 48; i++) {
      const r = (i / 48) * 4;
      const pNorm = (4 * r) / Math.pow(1 + r, 2);
      const x = x0 + (r / 4) * plotW;
      const y = yBot - pNorm * plotH;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    const powerCurve = pts.join(' ');
    const peakX = x0 + (1 / 4) * plotW; // 458
    const peakY = yBot - plotH; // 64
    const misR = 0.06;
    const misX = x0 + (misR / 4) * plotW;
    const misY = yBot - ((4 * misR) / Math.pow(1 + misR, 2)) * plotH;

    return (
      <div className="rounded-xl bg-slate-50/80 border border-slate-200 p-4">
        <svg
          viewBox="0 0 680 228"
          className="w-full max-w-3xl mx-auto h-auto block"
          role="img"
          aria-label="Two-panel impedance matching diagram showing equivalent source Ro driving load RL and the load power transfer curve peaking at 100 percent when RL equals Ro"
        >
          {/* PANEL A: Equivalent Source-Load Circuit */}
          <rect x="8" y="8" width="322" height="212" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.3" />
          <text x="169" y="27" textAnchor="middle" fill="#0f172a" fontSize="10.5" fontWeight="700">
            A. Source–Load Equivalent Circuit
          </text>
          <text x="169" y="40" textAnchor="middle" fill="#64748b" fontSize="9">
            Amplifier Output ({renderSvgNotation('voc, Ro', 9)}) Driving Load ({renderSvgNotation('RL', 9)})
          </text>

          {/* Dashed Amplifier Output stage box */}
          <rect x="24" y="50" width="154" height="106" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="101" y="150" textAnchor="middle" fill="#64748b" fontSize="8.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            AMPLIFIER OUTPUT
          </text>

          {/* AC Voltage Source voc */}
          <circle cx="58" cy="102" r="15" fill="#eef2ff" stroke="#4f46e5" strokeWidth="1.8" />
          <path d="M 50 102 Q 54 95 58 102 T 66 102" fill="none" stroke="#4f46e5" strokeWidth="1.6" />
          <text x="36" y="106" textAnchor="end" fill="#4f46e5" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('voc', 9.5)}
          </text>

          {/* Top loop wire + Series Output Resistance Ro */}
          <line x1="58" y1="87" x2="58" y2="72" stroke="#334155" strokeWidth="1.8" />
          <line x1="58" y1="72" x2="94" y2="72" stroke="#334155" strokeWidth="1.8" />
          <rect x="94" y="64" width="46" height="16" rx="2.5" fill="#ffffff" stroke="#334155" strokeWidth="1.8" />
          <text x="117" y="59" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('Ro', 10)}
          </text>
          <line x1="140" y1="72" x2="254" y2="72" stroke="#334155" strokeWidth="1.8" />

          {/* Bottom return wire */}
          <line x1="58" y1="117" x2="58" y2="134" stroke="#334155" strokeWidth="1.8" />
          <line x1="58" y1="134" x2="254" y2="134" stroke="#334155" strokeWidth="1.8" />

          {/* Output port terminal circles */}
          <circle cx="178" cy="72" r="3.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="178" cy="134" r="3.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />

          {/* Load Resistor RL (closed loop, zero gaps) */}
          <line x1="254" y1="72" x2="254" y2="83" stroke="#059669" strokeWidth="2" />
          <rect x="245" y="83" width="18" height="40" rx="2.5" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
          <line x1="254" y1="123" x2="254" y2="134" stroke="#059669" strokeWidth="2" />
          <text x="271" y="106" fill="#065f46" fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('RL', 10.5)}
          </text>
          <text x="234" y="85" textAnchor="end" fill="#047857" fontSize="9.5" fontWeight="700">+</text>
          <text x="234" y="106" textAnchor="end" fill="#047857" fontSize="9.5" fontWeight="700">
            {renderSvgNotation('vL', 9.5)}
          </text>
          <text x="234" y="128" textAnchor="end" fill="#047857" fontSize="9.5" fontWeight="700">−</text>

          {/* Two Goals Strip at Bottom of Panel A */}
          <rect x="20" y="166" width="144" height="42" rx="6" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="1.1" />
          <text x="92" y="182" textAnchor="middle" fill="#065f46" fontSize="9.2" fontWeight="700">
            Max Power Transfer
          </text>
          <text x="92" y="198" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('RL = Ro', 9.5)}
          </text>

          <rect x="172" y="166" width="144" height="42" rx="6" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="1.1" />
          <text x="244" y="182" textAnchor="middle" fill="#3730a3" fontSize="9.2" fontWeight="700">
            Max Voltage Bridging
          </text>
          <text x="244" y="198" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            {renderSvgNotation('RL ≫ Ro', 9.5)}
          </text>

          {/* PANEL B: Normalized Power Curve PL / Pmax vs RL / Ro */}
          <rect x="350" y="8" width="322" height="212" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.3" />
          <text x="511" y="27" textAnchor="middle" fill="#0f172a" fontSize="10.5" fontWeight="700">
            B. Power Delivered vs. Resistance Ratio ({renderSvgNotation('RL / Ro', 10.5)})
          </text>
          <text x="511" y="40" textAnchor="middle" fill="#047857" fontSize="9" fontWeight="600">
            Load power peaks at 100% strictly when {renderSvgNotation('RL = Ro', 9)}
          </text>

          {/* Horizontal reference gridlines */}
          {[
            { pct: 0, label: '0%' },
            { pct: 50, label: '50%' },
            { pct: 100, label: '100%' },
          ].map((g) => {
            const y = yBot - (g.pct / 100) * plotH;
            return (
              <g key={g.label}>
                <line x1={x0} y1={y} x2={x0 + plotW} y2={y} stroke="#e2e8f0" strokeWidth="1" strokeDasharray={g.pct === 100 ? '4 3' : undefined} />
                <text x={x0 - 6} y={y + 3} textAnchor="end" fill="#64748b" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                  {g.label}
                </text>
              </g>
            );
          })}

          {/* Axes */}
          <line x1={x0} y1={yBot} x2={x0 + plotW + 6} y2={yBot} stroke="#334155" strokeWidth="1.6" />
          <line x1={x0} y1="54" x2={x0} y2={yBot} stroke="#334155" strokeWidth="1.6" />

          {/* Vertical dashed line at RL = Ro (r = 1) */}
          <line x1={peakX} y1={peakY} x2={peakX} y2={yBot} stroke="#059669" strokeWidth="1.4" strokeDasharray="4 3" />

          {/* Power Transfer Curve */}
          <path d={powerCurve} fill="none" stroke="#4f46e5" strokeWidth="2.8" strokeLinejoin="round" />

          {/* Peak Matched Dot */}
          <circle cx={peakX} cy={peakY} r="4.5" fill="#059669" />
          <text x={peakX + 8} y={peakY - 4} fill="#065f46" fontSize="9" fontWeight="700">
            Matched ({renderSvgNotation('RL = Ro', 9)}): 100% {renderSvgNotation('Pmax', 9)}
          </text>

          {/* Severe Mismatch Dot */}
          <circle cx={misX} cy={misY} r="3.8" fill="#dc2626" />
          <text x={misX + 8} y={misY + 4} fill="#b91c1c" fontSize="8.5" fontWeight="700">
            Mismatch ({renderSvgNotation('RL ≪ Ro', 8.5)})
          </text>

          {/* X-axis ticks */}
          {[0, 1, 2, 3, 4].map((rVal) => {
            const tx = x0 + (rVal / 4) * plotW;
            return (
              <g key={rVal}>
                <line x1={tx} y1={yBot} x2={tx} y2={yBot + 4} stroke="#334155" strokeWidth="1.3" />
                <text
                  x={tx}
                  y={yBot + 15}
                  textAnchor="middle"
                  fill={rVal === 1 ? '#047857' : '#64748b'}
                  fontSize="8.8"
                  fontWeight={rVal === 1 ? '700' : '500'}
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {rVal === 1 ? '1 (Match)' : rVal}
                </text>
              </g>
            );
          })}

          <text x={x0 + plotW} y="211" textAnchor="end" fill="#475569" fontSize="8.8" fontFamily="IBM Plex Mono, monospace">
            Ratio {renderSvgNotation('RL / Ro', 8.8)} →
          </text>
        </svg>
      </div>
    );
  }

  if (diagramId === 'thd-spectrum') {
    return (
      <div className="rounded-xl bg-slate-50/80 border border-slate-200 p-4">
        <svg
          viewBox="0 0 640 198"
          className="w-full max-w-2xl mx-auto h-auto block"
          role="img"
          aria-label="Total Harmonic Distortion diagram showing a pure 1 kHz sine wave entering a nonlinear amplifier and splitting into fundamental f1 plus unwanted integer harmonics 2f1, 3f1, and 4f1"
        >
          {/* Left: Single Pure Input */}
          <rect x="14" y="24" width="152" height="148" rx="9" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
          <text x="90" y="44" textAnchor="middle" fill="#334155" fontSize="10.5" fontWeight="700">
            Pure Input (1 Tone)
          </text>
          <line x1="28" y1="138" x2="152" y2="138" stroke="#475569" strokeWidth="1.5" />
          <line x1="72" y1="138" x2="72" y2="66" stroke="#4f46e5" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="72" cy="66" r="3.5" fill="#4f46e5" />
          <text x="72" y="155" textAnchor="middle" fill="#3730a3" fontSize="10.5" fontWeight="700">
            {renderSvgNotation('f1', 10.5)} (1 kHz)
          </text>

          {/* Center: Nonlinear Amp Block */}
          <line x1="166" y1="98" x2="196" y2="98" stroke="#475569" strokeWidth="2" />
          <polygon points="191,93 191,103 200,98" fill="#475569" />
          <rect x="202" y="62" width="118" height="72" rx="9" fill="#fff1f2" stroke="#fda4af" strokeWidth="1.6" />
          <text x="261" y="92" textAnchor="middle" fill="#9f1239" fontSize="10.5" fontWeight="700">
            Nonlinear
          </text>
          <text x="261" y="108" textAnchor="middle" fill="#9f1239" fontSize="10.5" fontWeight="700">
            Amplifier
          </text>
          <text x="261" y="124" textAnchor="middle" fill="#be123c" fontSize="9">
            (Curved / Clipped)
          </text>
          <line x1="320" y1="98" x2="350" y2="98" stroke="#475569" strokeWidth="2" />
          <polygon points="345,93 345,103 354,98" fill="#475569" />

          {/* Right: Output Harmonic Spectrum */}
          <rect x="356" y="24" width="270" height="148" rx="9" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.4" />
          <text x="491" y="44" textAnchor="middle" fill="#0f172a" fontSize="10.5" fontWeight="700">
            Output Spectrum (Fundamental + Harmonics)
          </text>
          <line x1="376" y1="138" x2="608" y2="138" stroke="#475569" strokeWidth="1.5" />

          {[
            { x: 406, h: 74, label: 'f1', sub: '1 kHz', tag: 'Wanted', color: '#4f46e5' },
            { x: 462, h: 38, label: '2f1', sub: '2 kHz', tag: 'D2', color: '#2563eb' },
            { x: 518, h: 48, label: '3f1', sub: '3 kHz', tag: 'D3', color: '#dc2626' },
            { x: 574, h: 22, label: '4f1', sub: '4 kHz', tag: 'D4', color: '#2563eb' },
          ].map((bar) => (
            <g key={bar.label}>
              <line x1={bar.x} y1="138" x2={bar.x} y2={138 - bar.h} stroke={bar.color} strokeWidth={bar.label === 'f1' ? 5.5 : 4} strokeLinecap="round" />
              <circle cx={bar.x} cy={138 - bar.h} r="3" fill={bar.color} />
              <text x={bar.x} y={138 - bar.h - 7} textAnchor="middle" fill={bar.color} fontSize="9.5" fontWeight="700">
                {bar.tag === 'Wanted' ? 'Wanted' : renderSvgNotation(bar.tag, 9.5)}
              </text>
              <text x={bar.x} y="153" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700">
                {renderSvgNotation(bar.label, 10)}
              </text>
              <text x={bar.x} y="165" textAnchor="middle" fill="#64748b" fontSize="8.5">
                {bar.sub}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (diagramId === 'imd-spectrum') {
    return (
      <div className="rounded-xl bg-slate-50/80 border border-slate-200 p-4">
        <svg
          viewBox="0 0 680 232"
          className="w-full max-w-3xl mx-auto h-auto block"
          role="img"
          aria-label="Two-panel graphical explanation showing why a normal bandpass filter easily blocks far-away 20 MHz harmonics while trapping 9.9 and 10.2 MHz IMD inside the passband, and why narrowing the filter cuts straight into the wanted 10.0 and 10.1 MHz signals too"
        >
          {/* PANEL A: Normal Filter Doorway */}
          <rect x="8" y="8" width="322" height="216" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.3" />
          <text x="169" y="27" textAnchor="middle" fill="#065f46" fontSize="10.5" fontWeight="700">
            A. Normal Filter (9.8–10.3 MHz): Blocks Harmonics
          </text>
          <text x="169" y="40" textAnchor="middle" fill="#b91c1c" fontSize="9" fontWeight="600">
            20 MHz sits outside (Blocked) · 9.9 &amp; 10.2 MHz sneak inside!
          </text>

          {/* Green Bandpass Doorway curve */}
          <path
            d="M 52 178 C 68 178, 72 62, 88 62 L 210 62 C 226 62, 230 178, 246 178 Z"
            fill="#d1fae5"
            fillOpacity="0.5"
            stroke="#059669"
            strokeWidth="2"
          />
          <line x1="22" y1="178" x2="316" y2="178" stroke="#334155" strokeWidth="1.5" />

          {[
            { x: 96, h: 58, label: '9.9', sym: '2f1−f2', color: '#dc2626', tag: 'Trapped' },
            { x: 132, h: 100, label: '10.0', sym: 'f1', color: '#4f46e5', tag: 'Wanted' },
            { x: 166, h: 100, label: '10.1', sym: 'f2', color: '#4f46e5', tag: 'Wanted' },
            { x: 202, h: 58, label: '10.2', sym: '2f2−f1', color: '#dc2626', tag: 'Trapped' },
            { x: 282, h: 14, ghostH: 48, label: '20.0', sym: '2f1', color: '#94a3b8', tag: '✕ Blocked' },
          ].map((s) => (
            <g key={s.label}>
              {s.ghostH && (
                <line x1={s.x} y1="178" x2={s.x} y2={178 - s.ghostH} stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 3" opacity="0.55" />
              )}
              <line x1={s.x} y1="178" x2={s.x} y2={178 - s.h} stroke={s.color} strokeWidth={s.tag === 'Wanted' ? 4.5 : 3.2} strokeLinecap="round" />
              <circle cx={s.x} cy={178 - s.h} r="3" fill={s.color} />
              <text x={s.x} y={178 - (s.ghostH ?? s.h) - 6} textAnchor="middle" fill={s.color === '#94a3b8' ? '#475569' : s.color} fontSize="8.8" fontWeight="700">
                {renderSvgNotation(s.sym, 8.8)}
              </text>
              <text x={s.x} y="192" textAnchor="middle" fill="#334155" fontSize="8.8" fontWeight="700">
                {s.label}
              </text>
              <text x={s.x} y="205" textAnchor="middle" fill={s.color === '#dc2626' ? '#b91c1c' : '#64748b'} fontSize="8" fontWeight="700">
                {s.tag}
              </text>
            </g>
          ))}
          <text x="312" y="218" textAnchor="end" fill="#64748b" fontSize="8">MHz →</text>

          {/* PANEL B: Shrinking the Filter Cuts Wanted Signals Too */}
          <rect x="350" y="8" width="322" height="216" rx="10" fill="#ffffff" stroke="#fcd34d" strokeWidth="1.4" />
          <text x="511" y="27" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="700">
            B. Try Tightening Filter to Block 9.9 &amp; 10.2 MHz
          </text>
          <text x="511" y="40" textAnchor="middle" fill="#b91c1c" fontSize="9" fontWeight="600">
            Sloping filter walls chop wanted 10.0 &amp; 10.1 MHz too!
          </text>

          {/* Dashed normal filter reference */}
          <path
            d="M 380 178 C 396 178, 402 62, 420 62 L 602 62 C 620 62, 626 178, 642 178"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.3"
            strokeDasharray="4 4"
          />
          {/* Narrowed amber filter */}
          <path
            d="M 418 178 C 452 178, 472 68, 511 68 C 550 68, 570 178, 604 178 Z"
            fill="#fef3c7"
            fillOpacity="0.65"
            stroke="#d97706"
            strokeWidth="2.2"
          />
          <line x1="364" y1="178" x2="658" y2="178" stroke="#334155" strokeWidth="1.5" />

          {[
            { x: 432, h: 14, ghostH: 58, label: '9.9', sym: '2f1−f2', color: '#dc2626', tag: 'Reduced' },
            { x: 484, h: 62, ghostH: 100, label: '10.0', sym: 'f1', color: '#4f46e5', tag: 'Crushed!' },
            { x: 538, h: 62, ghostH: 100, label: '10.1', sym: 'f2', color: '#4f46e5', tag: 'Crushed!' },
            { x: 590, h: 14, ghostH: 58, label: '10.2', sym: '2f2−f1', color: '#dc2626', tag: 'Reduced' },
          ].map((s) => (
            <g key={s.label}>
              <line x1={s.x} y1="178" x2={s.x} y2={178 - s.ghostH} stroke={s.color} strokeWidth="2" strokeDasharray="3 3" opacity="0.45" />
              <line x1={s.x} y1="178" x2={s.x} y2={178 - s.h} stroke={s.color} strokeWidth={s.color === '#4f46e5' ? 4.5 : 3.2} strokeLinecap="round" />
              <circle cx={s.x} cy={178 - s.h} r="3" fill={s.color} />
              <text x={s.x} y={178 - s.ghostH - 6} textAnchor="middle" fill={s.color} fontSize="8.8" fontWeight="700">
                {renderSvgNotation(s.sym, 8.8)}
              </text>
              <text x={s.x} y="192" textAnchor="middle" fill="#334155" fontSize="8.8" fontWeight="700">
                {s.label}
              </text>
              <text x={s.x} y="205" textAnchor="middle" fill={s.color === '#4f46e5' ? '#b45309' : '#64748b'} fontSize="8" fontWeight="700">
                {s.tag}
              </text>
            </g>
          ))}
          <text x="654" y="218" textAnchor="end" fill="#64748b" fontSize="8">MHz →</text>
        </svg>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-slate-50/80 border border-slate-200 p-4">
      <svg
        viewBox="0 0 640 206"
        className="w-full max-w-2xl mx-auto h-auto block"
        role="img"
        aria-label="Inverting amplifier phase response curve showing 270 degrees at very low frequency, 225 degrees at fL, steady 180 degrees in midband, 135 degrees at fH, and 90 degrees at very high frequency"
      >
        {/* Midband band */}
        <rect x="176" y="24" width="280" height="144" fill="#fffbeb" opacity="0.75" />

        {/* Horizontal phase reference lines */}
        {[
          { y: 36, label: '270°' },
          { y: 66, label: '225°' },
          { y: 96, label: '180°' },
          { y: 126, label: '135°' },
          { y: 156, label: '90°' },
        ].map((row) => (
          <g key={row.label}>
            <line
              x1="62"
              y1={row.y}
              x2="604"
              y2={row.y}
              stroke={row.label === '180°' ? '#94a3b8' : '#e2e8f0'}
              strokeWidth={row.label === '180°' ? 1.4 : 1}
              strokeDasharray={row.label === '180°' ? '5 4' : undefined}
            />
            <text x="54" y={row.y + 4} textAnchor="end" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              {row.label}
            </text>
          </g>
        ))}

        {/* Axes */}
        <line x1="62" y1="168" x2="608" y2="168" stroke="#334155" strokeWidth="1.8" />
        <line x1="62" y1="20" x2="62" y2="168" stroke="#334155" strokeWidth="1.8" />

        {/* Cutoff vertical lines */}
        <line x1="176" y1="66" x2="176" y2="168" stroke="#d97706" strokeWidth="1.2" strokeDasharray="4 3" />
        <line x1="456" y1="126" x2="456" y2="168" stroke="#d97706" strokeWidth="1.2" strokeDasharray="4 3" />

        {/* Phase curve: 270 -> 225 at fL -> 180 midband -> 135 at fH -> 90 */}
        <path
          d="M 74 38 C 122 40, 148 52, 176 66 C 206 82, 232 95, 268 96 L 364 96 C 400 97, 426 110, 456 126 C 484 140, 514 152, 578 155"
          fill="none"
          stroke="#d97706"
          strokeWidth="3"
        />

        {/* Points at fL and fH */}
        <circle cx="176" cy="66" r="4.5" fill="#b45309" />
        <circle cx="456" cy="126" r="4.5" fill="#b45309" />

        {/* Annotations */}
        <text x="316" y="87" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700">
          Midband Inversion (Steady 180°)
        </text>
        <text x="190" y="59" fill="#b45309" fontSize="10" fontWeight="700">
          +45° Lead at {renderSvgNotation('fL', 10)}
        </text>
        <text x="444" y="142" textAnchor="end" fill="#b45309" fontSize="10" fontWeight="700">
          −45° Lag at {renderSvgNotation('fH', 10)}
        </text>

        {/* Bottom axis labels */}
        <text x="176" y="186" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700">
          {renderSvgNotation('fL', 11.5)}
        </text>
        <text x="456" y="186" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="700">
          {renderSvgNotation('fH', 11.5)}
        </text>
        <text x="606" y="186" textAnchor="end" fill="#475569" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
          Frequency f (log scale) →
        </text>
      </svg>
    </div>
  );
};

export const TopicConceptGuide: React.FC<TopicConceptGuideProps> = ({
  topicId,
  topicTitle,
  isTopicImplemented,
  onSwitchToStudio,
}) => {
  const guide = CONCEPT_GUIDES[topicId];
  const sections = guide?.sections ?? [];

  return (
    <div className="space-y-6">
      {/* Clean Topic Header (no unit-name eyebrow per instructor preference) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {topicId} {topicTitle}
          </h2>
          {guide?.tagline && (
            <p className="mt-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              <RichMathText text={guide.tagline} inline />
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onSwitchToStudio}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Layers className="w-4 h-4" />
          Open Interactive Studio
        </button>
      </div>

      {sections.length > 0 ? (
        <div className="space-y-5">
          {sections.map((section, idx) => (
            <article
              key={section.id}
              className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-baseline gap-3 border-b border-slate-100 pb-3">
                <span className="font-mono text-xs font-bold text-indigo-600 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  {section.heading}
                </h3>
              </div>

              <div className="space-y-3">
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-sm sm:text-base text-slate-700 leading-relaxed"
                  >
                    <RichMathText text={paragraph} inline />
                  </p>
                ))}
              </div>

              {section.diagramId && (
                <ConceptGuideDiagram diagramId={section.diagramId} />
              )}

              {section.formula && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  {section.formulaLabel && (
                    <span className="text-xs font-mono font-semibold text-slate-600">
                      {section.formulaLabel}
                    </span>
                  )}
                  <div className="text-base sm:text-lg font-semibold text-slate-900">
                    <MathFormula formula={section.formula} />
                  </div>
                </div>
              )}

              {section.keyPoints && section.keyPoints.length > 0 && (
                <ul className="space-y-2 pl-5 list-disc text-sm sm:text-base text-slate-700 leading-relaxed">
                  {section.keyPoints.map((pt, kIdx) => (
                    <li key={kIdx}>
                      <RichMathText text={pt} inline />
                    </li>
                  ))}
                </ul>
              )}

              {section.analogy && (
                <div className="rounded-xl bg-amber-50/70 border border-amber-200 px-4 py-3 flex items-start gap-2.5">
                  <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                    <strong>Analogy:</strong> <RichMathText text={section.analogy} inline />
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <section className="bg-white rounded-xl border border-dashed border-slate-300 p-6 sm:p-8 space-y-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
              <BookOpenText className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Concept Guide Ready for {topicId} {topicTitle}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                This dedicated Concept Guide space is ready for your basic explanation, definitions, key points, and classroom analogies for{' '}
                <strong className="text-slate-900">
                  {topicId} {topicTitle}
                </strong>
                . Share the exact content you would like to include here and it will be formatted cleanly for classroom projection.
              </p>
            </div>
          </div>

          {isTopicImplemented && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onSwitchToStudio}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5" />
                Return to Interactive Studio
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
