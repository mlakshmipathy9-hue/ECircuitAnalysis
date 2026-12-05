import React, { useState } from 'react';
import { Copy, Check, ArrowRight, BookOpen, Library } from 'lucide-react';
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
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-indigo-600 mb-1">
            Electronic Circuit Analysis (ECA) · Official Course Curriculum
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Course Syllabus — Topic-Wise Breakdown
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            Topic-wise split for Units 1 through 5 along with prescribed textbooks and references. Switch between topic-wise list and original paragraph format or copy any unit directly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Format Switcher */}
          <div
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg"
            role="group"
            aria-label="Syllabus display format"
          >
            <button
              type="button"
              onClick={() => setViewMode('topics')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'topics'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Topic-Wise Split
            </button>
            <button
              type="button"
              onClick={() => setViewMode('paragraph')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'paragraph'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Verbatim Text
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleCopy('all', buildCompleteSyllabusText())}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap"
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

      {/* All 5 Units Syllabus Cards with Hierarchical Numeric Topic Split */}
      <div className="space-y-5">
        {COURSE_UNITS.map((unit) => {
          const isUnit1 = unit.id === 'unit-1';
          const isCopied = copiedId === unit.id;
          const groupCount = unit.syllabusTopicGroups.length;
          const totalTopicCount = unit.syllabusTopicGroups.reduce(
            (sum, g) => sum + g.items.length,
            0
          );

          return (
            <section
              key={unit.id}
              className={`bg-white rounded-xl border p-5 sm:p-6 space-y-5 ${
                isUnit1 ? 'border-indigo-200' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <BookOpen
                    className={`w-4 h-4 shrink-0 ${
                      isUnit1 ? 'text-indigo-600' : 'text-slate-500'
                    }`}
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-indigo-600 tabular-nums">
                        UNIT {unit.unitNumber}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-slate-500 tabular-nums">
                        {totalTopicCount} Topics
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-slate-500">
                        {unit.hasFullStudio
                          ? 'Full 5-Tab Interactive Studio'
                          : 'Notes & Real-Time Lab'}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {unit.title}
                    </h3>
                  </div>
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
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
                        gIdx > 0 ? 'pt-4 border-t border-slate-100' : ''
                      }
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h4 className="text-xs font-semibold text-slate-700">
                          {group.groupTitle}
                        </h4>
                        <span className="text-xs font-mono text-slate-400 tabular-nums">
                          {group.items.length} topics
                        </span>
                      </div>

                      <ol className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {group.items.map((topic, tIdx) => (
                          <li
                            key={`${group.groupTitle}-${tIdx}`}
                            className="flex items-start gap-2.5 rounded-lg bg-slate-50 border border-slate-200/75 px-3.5 py-2.5 text-sm text-slate-800 leading-snug"
                          >
                            <span className="font-mono text-xs font-semibold text-indigo-600 tabular-nums mt-0.5 shrink-0 min-w-[2.4rem]">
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
                <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-4 sm:p-5 space-y-3 select-text">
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
        <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Library className="w-4 h-4 text-indigo-600 shrink-0" />
              <h3 className="text-base font-bold text-slate-900">Textbooks</h3>
            </div>
            <button
              type="button"
              onClick={() =>
                void handleCopy(
                  'textbooks',
                  `Textbooks:\n${COURSE_TEXTBOOKS.join('\n')}`
                )
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-700 transition-colors"
            >
              {copiedId === 'textbooks' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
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
                className="rounded-lg bg-slate-50 border border-slate-200/70 p-3.5"
              >
                {book}
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Library className="w-4 h-4 text-emerald-600 shrink-0" />
              <h3 className="text-base font-bold text-slate-900">References</h3>
            </div>
            <button
              type="button"
              onClick={() => void handleCopy('references', buildBooksText())}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-700 transition-colors"
            >
              {copiedId === 'references' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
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
                className="rounded-lg bg-slate-50 border border-slate-200/70 p-3.5"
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
