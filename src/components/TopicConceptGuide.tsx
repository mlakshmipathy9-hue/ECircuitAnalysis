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

  if (diagramId === 'hybrid-pi-model') {
    return (
      <div className="rounded-xl bg-slate-50/80 border border-slate-200 p-4">
        <svg
          viewBox="0 0 680 236"
          className="w-full max-w-2xl mx-auto h-auto block"
          role="img"
          aria-label="Side-by-side comparison showing a real NPN Bipolar Junction Transistor symbol replaced for small AC signals by the Linear AC Hybrid-pi equivalent circuit with r-pi, v-pi, controlled current source gm times v-pi, and output resistance ro"
        >
          <defs>
            <marker id="cg-hpi-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#4f46e5" />
            </marker>
            <marker id="cg-hpi-src" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,0.5 L6,3.5 L0,6.5 Z" fill="#0f766e" />
            </marker>
            <marker id="cg-hpi-ib" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0.5 L5,3 L0,5.5 Z" fill="#d97706" />
            </marker>
          </defs>

          {/* Left Panel: Real BJT Symbol */}
          <rect x="12" y="12" width="176" height="212" rx="12" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.2" />
          <text x="100" y="32" textAnchor="middle" fill="#475569" fontSize="9.5" fontWeight="700" letterSpacing="0.5">
            REAL BJT SYMBOL
          </text>

          {/* BJT circle */}
          <circle cx="102" cy="112" r="34" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.4" />
          {/* Base vertical bar */}
          <line x1="90" y1="90" x2="90" y2="134" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
          {/* Base lead */}
          <line x1="46" y1="112" x2="90" y2="112" stroke="#1e293b" strokeWidth="2" />
          <circle cx="46" cy="112" r="3.5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
          <text x="34" y="116" textAnchor="end" fill="#4f46e5" fontSize="12" fontWeight="800">B</text>

          {/* Collector lead */}
          <line x1="90" y1="101" x2="122" y2="79" stroke="#1e293b" strokeWidth="2" />
          <line x1="122" y1="79" x2="122" y2="56" stroke="#1e293b" strokeWidth="2" />
          <circle cx="122" cy="56" r="3.5" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
          <text x="132" y="60" fill="#0f766e" fontSize="12" fontWeight="800">C</text>

          {/* Emitter lead with NPN outward arrow */}
          <line x1="90" y1="123" x2="122" y2="145" stroke="#1e293b" strokeWidth="2" />
          <polygon points="118,142 108,141 113,133" fill="#1e293b" />
          <line x1="122" y1="145" x2="122" y2="168" stroke="#1e293b" strokeWidth="2" />
          <circle cx="122" cy="168" r="3.5" fill="#ffffff" stroke="#475569" strokeWidth="2" />
          <text x="132" y="172" fill="#475569" fontSize="12" fontWeight="800">E</text>

          {/* Left panel subtitle */}
          <text x="100" y="196" textAnchor="middle" fill="#64748b" fontSize="9.2" fontWeight="600">
            Nonlinear Semiconductor
          </text>
          <text x="100" y="210" textAnchor="middle" fill="#94a3b8" fontSize="8.5">
            Hard to solve directly
          </text>

          {/* Center Transformation Arrow */}
          <text x="229" y="92" textAnchor="middle" fill="#4f46e5" fontSize="9" fontWeight="700">
            Replace for
          </text>
          <text x="229" y="104" textAnchor="middle" fill="#4f46e5" fontSize="9" fontWeight="700">
            Small AC Signals
          </text>
          <line x1="196" y1="116" x2="258" y2="116" stroke="#4f46e5" strokeWidth="2.4" markerEnd="url(#cg-hpi-arrow)" />
          <text x="229" y="133" textAnchor="middle" fill="#64748b" fontSize="8.5" fontWeight="600">
            Set by DC {renderSvgNotation('IC', 8.5)}
          </text>

          {/* Right Panel: Linear AC Hybrid-π Equivalent */}
          <rect x="270" y="12" width="398" height="212" rx="12" fill="#ffffff" stroke="#c7d2fe" strokeWidth="1.4" />
          <text x="469" y="32" textAnchor="middle" fill="#4338ca" fontSize="9.5" fontWeight="700" letterSpacing="0.5">
            LINEAR AC HYBRID-π MODEL (WHAT IS WHAT)
          </text>

          {/* Base terminal B and input wire */}
          <circle cx="294" cy="72" r="3.8" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
          <text x="284" y="76" textAnchor="end" fill="#4f46e5" fontSize="12" fontWeight="800">B</text>
          <line x1="298" y1="72" x2="342" y2="72" stroke="#1e293b" strokeWidth="2" />
          {/* Tiny ib current indicator */}
          <line x1="306" y1="62" x2="326" y2="62" stroke="#d97706" strokeWidth="1.4" markerEnd="url(#cg-hpi-ib)" />
          <text x="316" y="56" textAnchor="middle" fill="#b45309" fontSize="9" fontWeight="700">
            {renderSvgNotation('ib', 9)}
          </text>

          {/* Input Resistance rπ */}
          <line x1="342" y1="72" x2="342" y2="92" stroke="#1e293b" strokeWidth="2" />
          <polyline
            points="342,92 335,97 349,104 335,111 349,118 335,125 349,132 335,139 342,144"
            fill="none"
            stroke="#4f46e5"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <line x1="342" y1="144" x2="342" y2="168" stroke="#1e293b" strokeWidth="2" />
          <circle cx="342" cy="168" r="2.8" fill="#1e293b" />

          {/* Control voltage vπ across rπ */}
          <text x="314" y="96" textAnchor="middle" fill="#d97706" fontSize="11.5" fontWeight="800">+</text>
          <text x="314" y="121" textAnchor="middle" fill="#b45309" fontSize="11.5" fontWeight="800">
            {renderSvgNotation('vπ', 11.5)}
          </text>
          <text x="314" y="146" textAnchor="middle" fill="#d97706" fontSize="11.5" fontWeight="800">−</text>
          <text x="314" y="159" textAnchor="middle" fill="#92400e" fontSize="7.6" fontWeight="600">
            Control V
          </text>

          {/* rπ callout text */}
          <text x="357" y="109" fill="#4338ca" fontSize="12" fontWeight="800">
            {renderSvgNotation('rπ', 12)}
          </text>
          <text x="357" y="123" fill="#475569" fontSize="8.4" fontWeight="600">
            Input Resistance
          </text>
          <text x="357" y="135" fill="#64748b" fontSize="8.2">
            (= β / {renderSvgNotation('gm', 8.2)})
          </text>

          {/* Controlled Current Source gm·vπ */}
          <line x1="468" y1="72" x2="468" y2="96" stroke="#1e293b" strokeWidth="2" />
          <polygon
            points="468,96 490,118 468,140 446,118"
            fill="#f0fdfa"
            stroke="#0f766e"
            strokeWidth="2.1"
          />
          <line x1="468" y1="104" x2="468" y2="128" stroke="#0f766e" strokeWidth="2" markerEnd="url(#cg-hpi-src)" />
          <line x1="468" y1="140" x2="468" y2="168" stroke="#1e293b" strokeWidth="2" />
          <circle cx="468" cy="168" r="2.8" fill="#1e293b" />

          {/* gm·vπ callout text */}
          <text x="498" y="109" fill="#0f766e" fontSize="11.5" fontWeight="800">
            {renderSvgNotation('gm', 11.5)}·{renderSvgNotation('vπ', 11.5)}
          </text>
          <text x="498" y="123" fill="#475569" fontSize="8.4" fontWeight="600">
            Amplifying Source
          </text>
          <text x="498" y="135" fill="#64748b" fontSize="8.2">
            Pulls {renderSvgNotation('ic', 8.2)} down
          </text>

          {/* Collector top rail */}
          <line x1="468" y1="72" x2="642" y2="72" stroke="#1e293b" strokeWidth="2" />
          <circle cx="584" cy="72" r="2.6" fill="#64748b" />
          <circle cx="642" cy="72" r="3.8" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
          <text x="652" y="76" fill="#0f766e" fontSize="12" fontWeight="800">C</text>

          {/* Dashed Output Resistance ro */}
          <line x1="584" y1="72" x2="584" y2="92" stroke="#64748b" strokeWidth="1.6" strokeDasharray="3 3" />
          <polyline
            points="584,92 578,97 590,104 578,111 590,118 578,125 590,132 578,139 584,144"
            fill="none"
            stroke="#64748b"
            strokeWidth="1.8"
            strokeDasharray="3 2"
            strokeLinejoin="round"
          />
          <line x1="584" y1="144" x2="584" y2="168" stroke="#64748b" strokeWidth="1.6" strokeDasharray="3 3" />
          <circle cx="584" cy="168" r="2.6" fill="#64748b" />

          {/* ro callout text */}
          <text x="598" y="109" fill="#475569" fontSize="11.5" fontWeight="800">
            {renderSvgNotation('ro', 11.5)}
          </text>
          <text x="598" y="123" fill="#64748b" fontSize="8.2" fontWeight="600">
            Output Res.
          </text>
          <text x="598" y="135" fill="#94a3b8" fontSize="7.9">
            (often huge)
          </text>

          {/* Common Emitter (E) bottom rail */}
          <line x1="294" y1="168" x2="642" y2="168" stroke="#1e293b" strokeWidth="2" />
          <circle cx="468" cy="168" r="3.8" fill="#ffffff" stroke="#475569" strokeWidth="2" />
          <text x="468" y="185" textAnchor="middle" fill="#475569" fontSize="10.5" fontWeight="800">
            E (Common Emitter Line)
          </text>

          {/* Bottom summary strip */}
          <rect x="288" y="195" width="362" height="20" rx="6" fill="#eef2ff" />
          <text x="469" y="208.5" textAnchor="middle" fill="#3730a3" fontSize="8.8" fontWeight="700">
            Just Resistors + 1 Controlled Source  ⇒  Solve with Ohm&apos;s Law, KVL &amp; KCL
          </text>
        </svg>
      </div>
    );
  }

  if (diagramId === 'dependent-sources') {
    const cards: Array<{
      x: number;
      y: number;
      title: string;
      acronym: string;
      inputKind: 'voltage' | 'current';
      outputKind: 'voltage' | 'current';
      gainSym: string;
      inputSym: string;
      outputLabel: string;
      example: string;
      footer: string;
      accent: string;
      tint: string;
      border: string;
    }> = [
      {
        x: 12,
        y: 12,
        title: 'Voltage-Controlled Voltage Source',
        acronym: 'VCVS',
        inputKind: 'voltage',
        outputKind: 'voltage',
        gainSym: 'Av',
        inputSym: 'vi',
        outputLabel: 'Voltage Source (+ / −)',
        example: 'Ex: Op-Amp, V-Amp',
        footer: 'Voltage Amplifier  •  vo = Av · vi  (Gain in V/V)',
        accent: '#4338ca',
        tint: '#eef2ff',
        border: '#c7d2fe',
      },
      {
        x: 346,
        y: 12,
        title: 'Voltage-Controlled Current Source',
        acronym: 'VCCS',
        inputKind: 'voltage',
        outputKind: 'current',
        gainSym: 'gm',
        inputSym: 'vi',
        outputLabel: 'Current Source (Arrow)',
        example: 'Ex: BJT Hybrid-π, FET',
        footer: 'Transconductance Amp  •  io = gm · vi  (Gain in A/V)',
        accent: '#0f766e',
        tint: '#f0fdfa',
        border: '#99f6e4',
      },
      {
        x: 12,
        y: 164,
        title: 'Current-Controlled Current Source',
        acronym: 'CCCS',
        inputKind: 'current',
        outputKind: 'current',
        gainSym: 'Ai',
        inputSym: 'ii',
        outputLabel: 'Current Source (Arrow)',
        example: 'Ex: BJT (ic = β · ib)',
        footer: 'Current Amplifier  •  io = Ai · ii  (Gain in A/A)',
        accent: '#b45309',
        tint: '#fffbeb',
        border: '#fde68a',
      },
      {
        x: 346,
        y: 164,
        title: 'Current-Controlled Voltage Source',
        acronym: 'CCVS',
        inputKind: 'current',
        outputKind: 'voltage',
        gainSym: 'Rm',
        inputSym: 'ii',
        outputLabel: 'Voltage Source (+ / −)',
        example: 'Ex: Photodiode Amp',
        footer: 'Transresistance Amp  •  vo = Rm · ii  (Gain in V/A = Ω)',
        accent: '#be123c',
        tint: '#fff1f2',
        border: '#fecdd3',
      },
    ];

    return (
      <div className="rounded-xl bg-slate-50/80 border border-slate-200 p-4">
        <svg
          viewBox="0 0 680 316"
          className="w-full max-w-2xl mx-auto h-auto block"
          role="img"
          aria-label="Circuit symbols for all four controlled dependent sources: Voltage-Controlled Voltage Source VCVS, Voltage-Controlled Current Source VCCS, Current-Controlled Current Source CCCS, and Current-Controlled Voltage Source CCVS"
        >
          <defs>
            <marker id="cg-ds-ctrl" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0.5 L5,3 L0,5.5 Z" fill="#94a3b8" />
            </marker>
            <marker id="cg-ds-iin" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0.5 L5,3 L0,5.5 Z" fill="#d97706" />
            </marker>
            <marker id="cg-ds-cur-teal" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,0.5 L6,3.5 L0,6.5 Z" fill="#0f766e" />
            </marker>
            <marker id="cg-ds-cur-amber" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,0.5 L6,3.5 L0,6.5 Z" fill="#b45309" />
            </marker>
          </defs>

          {cards.map((c) => {
            const curMarker =
              c.acronym === 'VCCS' ? 'url(#cg-ds-cur-teal)' : 'url(#cg-ds-cur-amber)';
            return (
              <g key={c.acronym} transform={`translate(${c.x}, ${c.y})`}>
                {/* Card Frame */}
                <rect
                  x="0"
                  y="0"
                  width="322"
                  height="140"
                  rx="11"
                  fill="#ffffff"
                  stroke={c.border}
                  strokeWidth="1.4"
                />

                {/* Card Header */}
                <text x="12" y="19" fill="#1e293b" fontSize="9.6" fontWeight="700">
                  {c.title}
                </text>
                <rect x="270" y="6" width="42" height="17" rx="5" fill={c.tint} />
                <text
                  x="291"
                  y="17.8"
                  textAnchor="middle"
                  fill={c.accent}
                  fontSize="9"
                  fontWeight="800"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {c.acronym}
                </text>
                <line x1="10" y1="28" x2="312" y2="28" stroke="#f1f5f9" strokeWidth="1" />

                {/* Left Side: Controlling Input */}
                {c.inputKind === 'voltage' ? (
                  <g>
                    <line x1="26" y1="50" x2="54" y2="50" stroke="#334155" strokeWidth="1.8" />
                    <line x1="26" y1="96" x2="54" y2="96" stroke="#334155" strokeWidth="1.8" />
                    <circle cx="24" cy="50" r="3" fill="#ffffff" stroke="#334155" strokeWidth="1.7" />
                    <circle cx="24" cy="96" r="3" fill="#ffffff" stroke="#334155" strokeWidth="1.7" />
                    <rect
                      x="54"
                      y="44"
                      width="32"
                      height="58"
                      rx="6"
                      fill="#f8fafc"
                      stroke="#cbd5e1"
                      strokeWidth="1"
                      strokeDasharray="3 2"
                    />
                    <text x="70" y="57" textAnchor="middle" fill={c.accent} fontSize="11" fontWeight="800">
                      +
                    </text>
                    <text x="70" y="76" textAnchor="middle" fill="#1e293b" fontSize="11" fontWeight="800">
                      {renderSvgNotation('vi', 11)}
                    </text>
                    <text x="70" y="95" textAnchor="middle" fill={c.accent} fontSize="11" fontWeight="800">
                      −
                    </text>
                    <text x="58" y="112" textAnchor="middle" fill="#64748b" fontSize="7.6" fontWeight="600">
                      Control Voltage
                    </text>
                  </g>
                ) : (
                  <g>
                    <line x1="26" y1="50" x2="78" y2="50" stroke="#334155" strokeWidth="1.8" />
                    <line x1="78" y1="50" x2="78" y2="96" stroke="#334155" strokeWidth="1.8" />
                    <line x1="26" y1="96" x2="78" y2="96" stroke="#334155" strokeWidth="1.8" />
                    <circle cx="24" cy="50" r="3" fill="#ffffff" stroke="#334155" strokeWidth="1.7" />
                    <circle cx="24" cy="96" r="3" fill="#ffffff" stroke="#334155" strokeWidth="1.7" />
                    {/* Input current arrow */}
                    <line
                      x1="36"
                      y1="50"
                      x2="66"
                      y2="50"
                      stroke="#d97706"
                      strokeWidth="2"
                      markerEnd="url(#cg-ds-iin)"
                    />
                    <text x="52" y="43" textAnchor="middle" fill="#b45309" fontSize="10.5" fontWeight="800">
                      {renderSvgNotation('ii', 10.5)}
                    </text>
                    <text x="54" y="112" textAnchor="middle" fill="#64748b" fontSize="7.6" fontWeight="600">
                      Control Current
                    </text>
                  </g>
                )}

                {/* Middle Dashed Control Arrow */}
                <line
                  x1="92"
                  y1="73"
                  x2="138"
                  y2="73"
                  stroke="#94a3b8"
                  strokeWidth="1.4"
                  strokeDasharray="3 3"
                  markerEnd="url(#cg-ds-ctrl)"
                />
                <text x="114" y="67" textAnchor="middle" fill="#64748b" fontSize="7.6" fontWeight="600">
                  controls
                </text>

                {/* Right Side: Diamond Dependent Source Symbol */}
                <line x1="170" y1="38" x2="170" y2="52" stroke="#1e293b" strokeWidth="1.9" />
                <line x1="170" y1="94" x2="170" y2="108" stroke="#1e293b" strokeWidth="1.9" />
                <circle cx="170" cy="38" r="2.8" fill="#ffffff" stroke="#1e293b" strokeWidth="1.6" />
                <circle cx="170" cy="108" r="2.8" fill="#ffffff" stroke="#1e293b" strokeWidth="1.6" />

                <polygon
                  points="170,52 192,73 170,94 148,73"
                  fill={c.tint}
                  stroke={c.accent}
                  strokeWidth="2.1"
                />

                {c.outputKind === 'voltage' ? (
                  <g>
                    <text x="170" y="69" textAnchor="middle" fill={c.accent} fontSize="12" fontWeight="800">
                      +
                    </text>
                    <text x="170" y="87" textAnchor="middle" fill={c.accent} fontSize="12" fontWeight="800">
                      −
                    </text>
                  </g>
                ) : (
                  <line
                    x1="170"
                    y1="84"
                    x2="170"
                    y2="62"
                    stroke={c.accent}
                    strokeWidth="2.1"
                    markerEnd={curMarker}
                  />
                )}

                {/* Source Expression & Meaning */}
                <text x="202" y="64" fill={c.accent} fontSize="12" fontWeight="800">
                  {renderSvgNotation(c.gainSym, 12)} · {renderSvgNotation(c.inputSym, 12)}
                </text>
                <text x="202" y="79" fill="#334155" fontSize="8.3" fontWeight="700">
                  {c.outputLabel}
                </text>
                <text x="202" y="93" fill="#64748b" fontSize="8">
                  {c.example}
                </text>

                {/* Bottom Footer Bar */}
                <rect x="10" y="117" width="302" height="17" rx="5" fill={c.tint} />
                <text x="161" y="128.5" textAnchor="middle" fill={c.accent} fontSize="8.1" fontWeight="700">
                  {c.footer}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (diagramId === 'miller-effect') {
    return (
      <div className="rounded-xl bg-slate-50/80 border border-slate-200 p-4">
        <svg
          viewBox="0 0 680 232"
          className="w-full max-w-2xl mx-auto h-auto block"
          role="img"
          aria-label="Miller Effect diagram comparing a tiny 2 pF bridging capacitor C-mu across an inverting amplifier of gain minus 50 against its equivalent huge grounded input Miller capacitance CM,in of 102 pF and small output capacitance CM,out of 2 pF"
        >
          <defs>
            <marker id="cg-mil-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,1 L7,4 L0,7 Z" fill="#4f46e5" />
            </marker>
          </defs>

          {/* Left Panel: Physical Bridging Capacitor Cµ */}
          <rect x="12" y="12" width="282" height="208" rx="12" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.3" />
          <text x="153" y="30" textAnchor="middle" fill="#475569" fontSize="9.3" fontWeight="700" letterSpacing="0.4">
            PHYSICAL BRIDGING CAPACITOR ({renderSvgNotation('Cµ', 9.3)})
          </text>

          {/* Top bridging branch with Cµ */}
          <line x1="72" y1="126" x2="72" y2="66" stroke="#e11d48" strokeWidth="1.9" />
          <line x1="72" y1="66" x2="147" y2="66" stroke="#e11d48" strokeWidth="1.9" />
          <line x1="147" y1="53" x2="147" y2="79" stroke="#e11d48" strokeWidth="2.6" />
          <line x1="159" y1="53" x2="159" y2="79" stroke="#e11d48" strokeWidth="2.6" />
          <line x1="159" y1="66" x2="234" y2="66" stroke="#e11d48" strokeWidth="1.9" />
          <line x1="234" y1="66" x2="234" y2="126" stroke="#e11d48" strokeWidth="1.9" />

          <text x="153" y="47" textAnchor="middle" fill="#be123c" fontSize="10" fontWeight="800">
            Tiny {renderSvgNotation('Cµ', 10)} = 2 pF
          </text>
          <text x="153" y="92" textAnchor="middle" fill="#9f1239" fontSize="8.6" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            Voltage across = (1 + |{renderSvgNotation('Av', 8.6)}|)·{renderSvgNotation('vi', 8.6)} = 51 mV!
          </text>

          {/* Inverting Amplifier Triangle */}
          <line x1="42" y1="126" x2="112" y2="126" stroke="#1e293b" strokeWidth="2" />
          <circle cx="72" cy="126" r="3.2" fill="#e11d48" />
          <circle cx="40" cy="126" r="3.5" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
          <text x="31" y="130" textAnchor="end" fill="#4f46e5" fontSize="11" fontWeight="800">
            {renderSvgNotation('vi', 11)}
          </text>
          <text x="58" y="148" textAnchor="middle" fill="#4338ca" fontSize="8.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            +1 mV ↑
          </text>

          <polygon points="112,101 112,151 194,126" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" strokeLinejoin="round" />
          <text x="142" y="130" textAnchor="middle" fill="#312e81" fontSize="10.5" fontWeight="800">
            {renderSvgNotation('Av', 10.5)} = −50
          </text>

          <line x1="194" y1="126" x2="264" y2="126" stroke="#1e293b" strokeWidth="2" />
          <circle cx="234" cy="126" r="3.2" fill="#e11d48" />
          <circle cx="266" cy="126" r="3.5" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
          <text x="275" y="130" fill="#0f766e" fontSize="11" fontWeight="800">
            {renderSvgNotation('vo', 11)}
          </text>
          <text x="248" y="148" textAnchor="middle" fill="#be123c" fontSize="8.3" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            −50 mV ↓
          </text>

          {/* Left panel summary box */}
          <rect x="22" y="172" width="262" height="36" rx="7" fill="#fff1f2" stroke="#fecdd3" strokeWidth="1" />
          <text x="153" y="187" textAnchor="middle" fill="#9f1239" fontSize="8.4" fontWeight="700">
            Input goes UP (+1 mV) &amp; Output goes DOWN (−50 mV)
          </text>
          <text x="153" y="200" textAnchor="middle" fill="#be123c" fontSize="8.1" fontWeight="600">
            51 mV total across {renderSvgNotation('Cµ', 8.1)} ⇒ feels 51× bigger to input!
          </text>

          {/* Center Transformation Arrow */}
          <text x="332" y="102" textAnchor="middle" fill="#4f46e5" fontSize="8.8" fontWeight="700">
            Miller&apos;s
          </text>
          <text x="332" y="113" textAnchor="middle" fill="#4f46e5" fontSize="8.8" fontWeight="700">
            Theorem
          </text>
          <line x1="302" y1="124" x2="358" y2="124" stroke="#4f46e5" strokeWidth="2.4" markerEnd="url(#cg-mil-arrow)" />
          <text x="332" y="140" textAnchor="middle" fill="#64748b" fontSize="8" fontWeight="600">
            Split to GND
          </text>

          {/* Right Panel: Equivalent Grounded Miller Capacitances */}
          <rect x="370" y="12" width="298" height="208" rx="12" fill="#ffffff" stroke="#c7d2fe" strokeWidth="1.4" />
          <text x="519" y="30" textAnchor="middle" fill="#4338ca" fontSize="9.3" fontWeight="700" letterSpacing="0.4">
            EQUIVALENT MILLER CAPACITANCES
          </text>

          {/* Input Line & Amp & Output Line */}
          <line x1="392" y1="106" x2="478" y2="106" stroke="#1e293b" strokeWidth="2" />
          <circle cx="390" cy="106" r="3.4" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
          <text x="383" y="110" textAnchor="end" fill="#4f46e5" fontSize="10.5" fontWeight="800">
            {renderSvgNotation('vi', 10.5)}
          </text>

          <polygon points="478,83 478,129 552,106" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2" strokeLinejoin="round" />
          <text x="506" y="110" textAnchor="middle" fill="#312e81" fontSize="10" fontWeight="800">
            {renderSvgNotation('Av', 10)} = −50
          </text>

          <line x1="552" y1="106" x2="644" y2="106" stroke="#1e293b" strokeWidth="2" />
          <circle cx="646" cy="106" r="3.4" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
          <text x="653" y="110" fill="#0f766e" fontSize="10.5" fontWeight="800">
            {renderSvgNotation('vo', 10.5)}
          </text>

          {/* Huge Input Miller Capacitance CM,in */}
          <circle cx="434" cy="106" r="3.2" fill="#e11d48" />
          <line x1="434" y1="106" x2="434" y2="132" stroke="#e11d48" strokeWidth="2.2" />
          <line x1="420" y1="132" x2="448" y2="132" stroke="#e11d48" strokeWidth="2.8" />
          <line x1="420" y1="141" x2="448" y2="141" stroke="#e11d48" strokeWidth="2.8" />
          <line x1="434" y1="141" x2="434" y2="164" stroke="#e11d48" strokeWidth="2.2" />
          {/* Ground symbol left */}
          <line x1="422" y1="164" x2="446" y2="164" stroke="#475569" strokeWidth="1.8" />
          <line x1="426" y1="169" x2="442" y2="169" stroke="#475569" strokeWidth="1.5" />
          <line x1="430" y1="174" x2="438" y2="174" stroke="#475569" strokeWidth="1.3" />

          {/* CM,in callout above wire */}
          <text x="434" y="54" textAnchor="middle" fill="#be123c" fontSize="10.5" fontWeight="800">
            {renderSvgNotation('CM,in', 10.5)}
          </text>
          <text x="434" y="67" textAnchor="middle" fill="#475569" fontSize="8" fontWeight="600">
            = {renderSvgNotation('Cµ', 8)}·(1 + |{renderSvgNotation('Av', 8)}|)
          </text>
          <text x="434" y="81" textAnchor="middle" fill="#e11d48" fontSize="9.2" fontWeight="800" fontFamily="IBM Plex Mono, monospace">
            = 102 pF (HUGE!)
          </text>

          {/* Small Output Miller Capacitance CM,out */}
          <circle cx="600" cy="106" r="3" fill="#0f766e" />
          <line x1="600" y1="106" x2="600" y2="132" stroke="#0f766e" strokeWidth="1.8" />
          <line x1="589" y1="132" x2="611" y2="132" stroke="#0f766e" strokeWidth="2.2" />
          <line x1="589" y1="141" x2="611" y2="141" stroke="#0f766e" strokeWidth="2.2" />
          <line x1="600" y1="141" x2="600" y2="164" stroke="#0f766e" strokeWidth="1.8" />
          {/* Ground symbol right */}
          <line x1="588" y1="164" x2="612" y2="164" stroke="#475569" strokeWidth="1.8" />
          <line x1="592" y1="169" x2="608" y2="169" stroke="#475569" strokeWidth="1.5" />
          <line x1="596" y1="174" x2="604" y2="174" stroke="#475569" strokeWidth="1.3" />

          {/* CM,out callout above wire */}
          <text x="600" y="54" textAnchor="middle" fill="#0f766e" fontSize="10.5" fontWeight="800">
            {renderSvgNotation('CM,out', 10.5)}
          </text>
          <text x="600" y="67" textAnchor="middle" fill="#475569" fontSize="8" fontWeight="600">
            ≈ {renderSvgNotation('Cµ', 8)}
          </text>
          <text x="600" y="81" textAnchor="middle" fill="#0f766e" fontSize="8.8" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            ≈ 2.04 pF (Tiny)
          </text>

          {/* Right panel bottom strip */}
          <rect x="382" y="186" width="274" height="22" rx="6" fill="#eef2ff" />
          <text x="519" y="200.5" textAnchor="middle" fill="#3730a3" fontSize="8.5" fontWeight="700">
            Big {renderSvgNotation('CM,in', 8.5)} leaks high frequencies to ground ⇒ drops {renderSvgNotation('fH', 8.5)}
          </text>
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
