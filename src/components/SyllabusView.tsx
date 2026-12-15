import React, { useState } from 'react';
import { Copy, Check, ArrowRight } from 'lucide-react';
import {
  COURSE_REFERENCES,
  COURSE_TEXTBOOKS,
  COURSE_UNITS,
  CourseUnit,
  UnitId,
} from '../data/units';

interface SyllabusViewProps {
  onOpenUnit: (unitId: UnitId) => void;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below if clipboard API is restricted
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function getTopicIndex(
  unitNumber: number,
  groupCount: number,
  groupIndex: number,
  topicIndex: number
): string {
  if (groupCount > 1) {
    return `${unitNumber}.${groupIndex + 1}.${topicIndex + 1}`;
  }
  return `${unitNumber}.${topicIndex + 1}`;
}

function formatUnitTopicWiseText(unit: CourseUnit): string {
  const groupCount = unit.syllabusTopicGroups.length;
  const groups = unit.syllabusTopicGroups
    .map((group, gIdx) => {
      const lines = group.items.map(
        (item, tIdx) =>
          `  ${getTopicIndex(unit.unitNumber, groupCount, gIdx, tIdx)} ${item}`
      );
      return `${group.groupTitle}\n${lines.join('\n')}`;
    })
    .join('\n\n');
  return `UNIT ${unit.unitNumber} — ${unit.title}\n${groups}`;
}

export const SyllabusView: React.FC<SyllabusViewProps> = ({ onOpenUnit }) => {
  const [viewMode, setViewMode] = useState<'topics' | 'paragraph'>('topics');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2200);
    }
  };

  const buildCompleteSyllabusText = () => {
    const unitsBlock = COURSE_UNITS.map((u) =>
      viewMode === 'topics'
        ? formatUnitTopicWiseText(u)
        : `UNIT ${u.unitNumber}\n\n${u.syllabusText}`
    ).join('\n\n');

    const textbooksBlock = `Textbooks:\n${COURSE_TEXTBOOKS.join('\n')}`;
    const referencesBlock = `References:\n${COURSE_REFERENCES.join('\n')}`;

    return `${unitsBlock}\n\n${textbooksBlock}\n\n${referencesBlock}`;
  };

  const buildBooksText = () =>
    `Textbooks:\n${COURSE_TEXTBOOKS.join('\n')}\n\nReferences:\n${COURSE_REFERENCES.join('\n')}`;

  return (
    <div className="space-y-8">
      {/* Page Header + View Mode & Copy Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#102a4c]">
            Course Syllabus
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Topic-wise curriculum for Units 1 through 5 along with prescribed textbooks and references.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Format Switcher */}
          <div
            className="inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded"
            role="group"
            aria-label="Syllabus display format"
          >
            <button
              type="button"
              onClick={() => setViewMode('topics')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap ${
                viewMode === 'topics'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:text-[#102a4c]'
              }`}
            >
              Topic-Wise Split
            </button>
            <button
              type="button"
              onClick={() => setViewMode('paragraph')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap ${
                viewMode === 'paragraph'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:text-[#102a4c]'
              }`}
            >
              Verbatim Text
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleCopy('all', buildCompleteSyllabusText())}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#102a4c] rounded hover:bg-[#1b3f73] transition-colors whitespace-nowrap"
          >
            {copiedId === 'all' ? (
              <>
                <Check className="w-4 h-4" />
                Complete Syllabus Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy Complete Syllabus
              </>
            )}
          </button>
        </div>
      </div>

      {/* All 5 Units Syllabus Sections */}
      <div className="space-y-5">
        {COURSE_UNITS.map((unit) => {
          const isCopied = copiedId === unit.id;
          const groupCount = unit.syllabusTopicGroups.length;
          const totalTopicCount = unit.syllabusTopicGroups.reduce(
            (sum, g) => sum + g.items.length,
            0
          );

          return (
            <section
              key={unit.id}
              className="bg-white rounded border border-slate-300 p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-[#102a4c] flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-mono text-sm font-semibold text-[#1b3f73] tabular-nums shrink-0">
                      {unit.code}
                    </span>
                    <span>{unit.title}</span>
                    <span className="text-xs font-normal text-slate-500 tabular-nums">
                      ({totalTopicCount} topics)
                    </span>
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopy(
                        unit.id,
                        viewMode === 'topics'
                          ? formatUnitTopicWiseText(unit)
                          : `UNIT ${unit.unitNumber}\n\n${unit.syllabusText}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#102a4c] bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded transition-colors whitespace-nowrap"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Unit {unit.unitNumber}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenUnit(unit.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#102a4c] hover:bg-[#1b3f73] rounded transition-colors whitespace-nowrap"
                  >
                    Open Unit {unit.unitNumber}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {viewMode === 'topics' ? (
                <div className="space-y-5 select-text">
                  {unit.syllabusTopicGroups.map((group, gIdx) => (
                    <div
                      key={group.groupTitle}
                      className={
                        gIdx > 0 ? 'pt-4 border-t border-slate-200' : ''
                      }
                    >
                      {groupCount > 1 && (
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <h4 className="text-sm font-semibold text-[#102a4c]">
                            {group.groupTitle}
                          </h4>
                          <span className="text-xs font-mono text-slate-500 tabular-nums">
                            {group.items.length} topics
                          </span>
                        </div>
                      )}

                      <ol className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {group.items.map((topic, tIdx) => (
                          <li
                            key={`${group.groupTitle}-${tIdx}`}
                            className="flex items-start gap-2.5 rounded bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 leading-snug"
                          >
                            <span className="font-mono text-xs font-semibold text-[#1b3f73] tabular-nums mt-0.5 shrink-0 min-w-[2.4rem]">
                              {getTopicIndex(
                                unit.unitNumber,
                                groupCount,
                                gIdx,
                                tIdx
                              )}
                            </span>
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-3 select-text">
                  {unit.syllabusSections.map((sec, idx) => (
                    <p
                      key={idx}
                      className="text-sm sm:text-[15px] text-slate-900 leading-relaxed"
                    >
                      {sec.text}
                    </p>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Prescribed Textbooks & Reference Books */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded border border-slate-300 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-[#102a4c]">Textbooks</h3>
            <button
              type="button"
              onClick={() =>
                void handleCopy(
                  'textbooks',
                  `Textbooks:\n${COURSE_TEXTBOOKS.join('\n')}`
                )
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#102a4c] transition-colors"
            >
              {copiedId === 'textbooks' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>

          <ol className="space-y-3 text-sm text-slate-700 leading-relaxed select-text">
            {COURSE_TEXTBOOKS.map((book, idx) => (
              <li
                key={idx}
                className="rounded bg-slate-50 border border-slate-200 p-3.5"
              >
                {book}
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-white rounded border border-slate-300 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <h3 className="text-base font-bold text-[#102a4c]">References</h3>
            <button
              type="button"
              onClick={() => void handleCopy('references', buildBooksText())}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#102a4c] transition-colors"
            >
              {copiedId === 'references' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy All Books
                </>
              )}
            </button>
          </div>

          <ol className="space-y-3 text-sm text-slate-700 leading-relaxed select-text">
            {COURSE_REFERENCES.map((ref, idx) => (
              <li
                key={idx}
                className="rounded bg-slate-50 border border-slate-200 p-3.5"
              >
                {ref}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
};
