import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { COURSE_UNITS } from '../data/units';
import { Topic21LowFreqCsCe } from './Topic21LowFreqCsCe';
import { Topic22HighFreqModels } from './Topic22HighFreqModels';
import { Topic23HighFreqCe } from './Topic23HighFreqCe';
import { Topic24EmitterFollowerHf } from './Topic24EmitterFollowerHf';
import { Topic25HighFreqCs } from './Topic25HighFreqCs';
import { Topic26SourceFollowerHf } from './Topic26SourceFollowerHf';
import { Topic27FtAndGainBandwidth } from './Topic27FtAndGainBandwidth';
import { TopicDesignProblemsPanel } from './TopicDesignProblemsPanel';
import { UnitQuizPanel } from './UnitQuizPanel';
import { OtherUnitWorkspace } from './OtherUnitWorkspace';

export interface Unit2TopicItem {
  id: string; // e.g. '2.1'..'2.7'
  title: string;
  implemented: boolean;
}

export const UNIT_2_QUIZ_TOPIC_ID = 'unit-2-quiz';

type TopicViewMode = 'studio' | 'design';

const unit2Data = COURSE_UNITS[1];
const rawTopics = unit2Data.syllabusTopicGroups[0]?.items ?? [];

export const UNIT_2_TOPICS: Unit2TopicItem[] = rawTopics.map((title, idx) => ({
  id: `2.${idx + 1}`,
  title,
  implemented: idx <= 6,
}));

interface Unit2TopicStudioProps {
  activeTopicId: string;
  onSelectTopic: (topicId: string) => void;
  onAskTutor: (prompt: string) => void;
  onOpenUnit1: () => void;
}

export const Unit2TopicStudio: React.FC<Unit2TopicStudioProps> = ({
  activeTopicId,
  onSelectTopic,
  onAskTutor,
  onOpenUnit1,
}) => {
  const [viewMode, setViewMode] = useState<TopicViewMode>('studio');

  const isUnitQuizSelected = activeTopicId === UNIT_2_QUIZ_TOPIC_ID;
  const currentIdx = Math.max(
    0,
    UNIT_2_TOPICS.findIndex((t) => t.id === activeTopicId)
  );
  const currentTopic = UNIT_2_TOPICS[currentIdx] ?? UNIT_2_TOPICS[0];

  return (
    <div className="space-y-6">
      {/* Topic Selector & Academic Section Tabs */}
      <div className="bg-white rounded border border-slate-300 px-4 sm:px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span className="text-xs font-mono font-semibold text-[#102a4c] shrink-0">
            Unit 2
          </span>

          <span aria-hidden="true" className="hidden sm:inline text-slate-300">
            /
          </span>

          <div className="flex items-center gap-2 min-w-0 flex-1 sm:flex-initial">
            <label htmlFor="unit2-topic-select" className="sr-only">
              Select Unit 2 Topic
            </label>
            <select
              id="unit2-topic-select"
              value={isUnitQuizSelected ? UNIT_2_QUIZ_TOPIC_ID : currentTopic.id}
              onChange={(e) => onSelectTopic(e.target.value)}
              className="max-w-full sm:max-w-[360px] px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded focus:outline-none focus:border-[#102a4c] truncate"
            >
              {UNIT_2_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} {t.title}
                </option>
              ))}
              <option value={UNIT_2_QUIZ_TOPIC_ID}>
                Unit 2 Assessment Quiz (15 MCQs)
              </option>
            </select>
          </div>

          <span className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
            {isUnitQuizSelected
              ? 'End-of-Unit Quiz'
              : `Topic ${currentIdx + 1} of ${UNIT_2_TOPICS.length}`}
          </span>
        </div>

        {/* Section Tabs: Course Content, Numerical Problems */}
        {!isUnitQuizSelected && (
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded self-start lg:self-auto shrink-0"
            role="tablist"
            aria-label="Topic section"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'studio'}
              onClick={() => setViewMode('studio')}
              className={`px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'studio'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:text-[#102a4c] hover:bg-white'
              }`}
            >
              Course Content
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'design'}
              onClick={() => setViewMode('design')}
              className={`px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap ${
                viewMode === 'design'
                  ? 'bg-[#102a4c] text-white'
                  : 'text-slate-700 hover:text-[#102a4c] hover:bg-white'
              }`}
            >
              Numerical Problems
            </button>
          </div>
        )}
      </div>

      {/* Topic Content */}
      {isUnitQuizSelected ? (
        <UnitQuizPanel
          key="unit-2-end-quiz"
          unitId="unit-2"
          unitCode={unit2Data.code}
          unitTitle={unit2Data.title}
          onAskTutor={onAskTutor}
        />
      ) : viewMode === 'design' ? (
        <TopicDesignProblemsPanel
          key={`design-${currentTopic.id}`}
          topicId={currentTopic.id}
          topicTitle={currentTopic.title}
          isTopicImplemented={currentTopic.implemented}
          onAskTutor={onAskTutor}
        />
      ) : currentTopic.id === '2.1' ? (
        <Topic21LowFreqCsCe onAskTutor={onAskTutor} />
      ) : currentTopic.id === '2.2' ? (
        <Topic22HighFreqModels onAskTutor={onAskTutor} />
      ) : currentTopic.id === '2.3' ? (
        <Topic23HighFreqCe onAskTutor={onAskTutor} />
      ) : currentTopic.id === '2.4' ? (
        <Topic24EmitterFollowerHf onAskTutor={onAskTutor} />
      ) : currentTopic.id === '2.5' ? (
        <Topic25HighFreqCs onAskTutor={onAskTutor} />
      ) : currentTopic.id === '2.6' ? (
        <Topic26SourceFollowerHf onAskTutor={onAskTutor} />
      ) : currentTopic.id === '2.7' ? (
        <Topic27FtAndGainBandwidth onAskTutor={onAskTutor} />
      ) : (
        <div className="space-y-8">
          <section className="bg-white rounded border border-slate-200 p-6 sm:p-8 space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-mono font-semibold text-[#1b3f73]">
                Unit 2 · Topic {currentTopic.id}
              </div>
              <h2 className="text-2xl font-bold text-[#102a4c]">
                {currentTopic.id} {currentTopic.title}
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                Topic-level derivations and interactive schematics for {currentTopic.id} are scheduled next. Meanwhile, use the Unit 2 Frequency Response Lab and Governing Equations below—or revisit Topics 2.1–2.6.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectTopic('2.1')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#102a4c] hover:bg-[#1b3f73] rounded transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Open Topic 2.1
              </button>

              <button
                type="button"
                onClick={() =>
                  onAskTutor(
                    `Provide a clear, step-by-step derivation and worked example for Unit 2 Topic ${currentTopic.id}: ${currentTopic.title}.`
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#102a4c] bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded transition-colors whitespace-nowrap"
              >
                ECA Help
              </button>
            </div>
          </section>

          <OtherUnitWorkspace
            unit={unit2Data}
            onAskTutorPrompt={onAskTutor}
            onOpenUnit1={onOpenUnit1}
            showQuiz={false}
          />
        </div>
      )}
    </div>
  );
};
