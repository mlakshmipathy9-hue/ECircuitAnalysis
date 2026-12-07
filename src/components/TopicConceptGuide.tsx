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
