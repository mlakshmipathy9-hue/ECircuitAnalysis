import React, { useState } from 'react';
import { COURSE_UNITS } from '../data/units';
import { TopicLessonView } from './TopicLessonView';
import { UNIT_4_LESSONS } from '../data/unit4TopicsData';
import { TopicDesignProblemsPanel } from './TopicDesignProblemsPanel';
import { UnitQuizPanel } from './UnitQuizPanel';
import { OtherUnitWorkspace } from './OtherUnitWorkspace';

export interface Unit4TopicItem {
  id: string; // '4.1'..'4.8'
  groupTitle: string;
  title: string;
  implemented: boolean;
}

export const UNIT_4_QUIZ_TOPIC_ID = 'unit-4-quiz';

type TopicViewMode = 'studio' | 'design';

const unit4Data = COURSE_UNITS[3];
const rawGroups = unit4Data.syllabusTopicGroups ?? [];

let topicCounter = 0;
export const UNIT_4_TOPICS: Unit4TopicItem[] = rawGroups.flatMap((group) =>
  group.items.map((title) => {
    topicCounter += 1;
    const id = `4.${topicCounter}`;
    return {
      id,
      groupTitle: group.groupTitle,
      title,
      implemented: Boolean(UNIT_4_LESSONS[id]),
    };
  })
);

interface Unit4TopicStudioProps {
  activeTopicId: string;
  onSelectTopic: (topicId: string) => void;
  onAskTutor: (prompt: string) => void;
  onOpenUnit1: () => void;
}

export const Unit4TopicStudio: React.FC<Unit4TopicStudioProps> = ({
  activeTopicId,
  onSelectTopic,
  onAskTutor,
  onOpenUnit1,
}) => {
  const [viewMode, setViewMode] = useState<TopicViewMode>('studio');

  const isUnitQuizSelected = activeTopicId === UNIT_4_QUIZ_TOPIC_ID;
  const currentIdx = Math.max(
    0,
    UNIT_4_TOPICS.findIndex((t) => t.id === activeTopicId)
  );
  const currentTopic = UNIT_4_TOPICS[currentIdx] ?? UNIT_4_TOPICS[0];

  return (
    <div className="space-y-6">
      {/* Topic Selector & Academic Section Tabs */}
      <div className="bg-white rounded border border-slate-300 px-4 sm:px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span className="text-xs font-mono font-semibold text-[#102a4c] shrink-0">
            Unit 4
          </span>

          <span aria-hidden="true" className="hidden sm:inline text-slate-300">
            /
          </span>

          <div className="flex items-center gap-2 min-w-0 flex-1 sm:flex-initial">
            <label htmlFor="unit4-topic-select" className="sr-only">
              Select Unit 4 Topic
            </label>
            <select
              id="unit4-topic-select"
              value={isUnitQuizSelected ? UNIT_4_QUIZ_TOPIC_ID : currentTopic.id}
              onChange={(e) => onSelectTopic(e.target.value)}
              className="max-w-full sm:max-w-[360px] px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded focus:outline-none focus:border-[#102a4c] truncate"
            >
              {UNIT_4_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} {t.title}
                </option>
              ))}
              <option value={UNIT_4_QUIZ_TOPIC_ID}>
                Unit 4 Assessment Quiz (15 MCQs)
              </option>
            </select>
          </div>

          <span className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
            {isUnitQuizSelected
              ? 'End-of-Unit Quiz'
              : `Topic ${currentIdx + 1} of ${UNIT_4_TOPICS.length}`}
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
          key="unit-4-end-quiz"
          unitId="unit-4"
          unitCode={unit4Data.code}
          unitTitle={unit4Data.title}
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
      ) : UNIT_4_LESSONS[currentTopic.id] ? (
        <TopicLessonView
          key={currentTopic.id}
          lesson={UNIT_4_LESSONS[currentTopic.id]}
        />
      ) : (
        <OtherUnitWorkspace
          unit={unit4Data}
          onAskTutorPrompt={onAskTutor}
          onOpenUnit1={onOpenUnit1}
          showQuiz={false}
        />
      )}
    </div>
  );
};
