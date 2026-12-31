import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { COURSE_UNITS } from '../data/units';
import { Topic31FeedbackIntro } from './Topic31FeedbackIntro';
import { TopicLessonView } from './TopicLessonView';
import { UNIT_3_LESSONS } from '../data/unit3TopicsData';
import { TopicDesignProblemsPanel } from './TopicDesignProblemsPanel';
import { UnitQuizPanel } from './UnitQuizPanel';
import { OtherUnitWorkspace } from './OtherUnitWorkspace';

export interface Unit3TopicItem {
  id: string; // '3.1'..'3.15'
  groupTitle: string;
  title: string;
  implemented: boolean;
}

export const UNIT_3_QUIZ_TOPIC_ID = 'unit-3-quiz';

type TopicViewMode = 'studio' | 'design';

const unit3Data = COURSE_UNITS[2];
const rawGroups = unit3Data.syllabusTopicGroups ?? [];

let topicCounter = 0;
export const UNIT_3_TOPICS: Unit3TopicItem[] = rawGroups.flatMap((group) =>
  group.items.map((title) => {
    topicCounter += 1;
    const id = `3.${topicCounter}`;
    return {
      id,
      groupTitle: group.groupTitle,
      title,
      implemented: id === '3.1' || Boolean(UNIT_3_LESSONS[id]),
    };
  })
);

interface Unit3TopicStudioProps {
  activeTopicId: string;
  onSelectTopic: (topicId: string) => void;
  onAskTutor: (prompt: string) => void;
  onOpenUnit1: () => void;
}

export const Unit3TopicStudio: React.FC<Unit3TopicStudioProps> = ({
  activeTopicId,
  onSelectTopic,
  onAskTutor,
  onOpenUnit1,
}) => {
  const [viewMode, setViewMode] = useState<TopicViewMode>('studio');

  const isUnitQuizSelected = activeTopicId === UNIT_3_QUIZ_TOPIC_ID;
  const currentIdx = Math.max(
    0,
    UNIT_3_TOPICS.findIndex((t) => t.id === activeTopicId)
  );
  const currentTopic = UNIT_3_TOPICS[currentIdx] ?? UNIT_3_TOPICS[0];

  return (
    <div className="space-y-6">
      {/* Topic Selector & Academic Section Tabs */}
      <div className="bg-white rounded border border-slate-300 px-4 sm:px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span className="text-xs font-mono font-semibold text-[#102a4c] shrink-0">
            Unit 3
          </span>

          <span aria-hidden="true" className="hidden sm:inline text-slate-300">
            /
          </span>

          <div className="flex items-center gap-2 min-w-0 flex-1 sm:flex-initial">
            <label htmlFor="unit3-topic-select" className="sr-only">
              Select Unit 3 Topic
            </label>
            <select
              id="unit3-topic-select"
              value={isUnitQuizSelected ? UNIT_3_QUIZ_TOPIC_ID : currentTopic.id}
              onChange={(e) => onSelectTopic(e.target.value)}
              className="max-w-full sm:max-w-[360px] px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded focus:outline-none focus:border-[#102a4c] truncate"
            >
              {UNIT_3_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} {t.title}
                </option>
              ))}
              <option value={UNIT_3_QUIZ_TOPIC_ID}>
                Unit 3 Assessment Quiz (15 MCQs)
              </option>
            </select>
          </div>

          <span className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
            {isUnitQuizSelected
              ? 'End-of-Unit Quiz'
              : `Topic ${currentIdx + 1} of ${UNIT_3_TOPICS.length}`}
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
          key="unit-3-end-quiz"
          unitId="unit-3"
          unitCode={unit3Data.code}
          unitTitle={unit3Data.title}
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
      ) : currentTopic.id === '3.1' ? (
        <Topic31FeedbackIntro onAskTutor={onAskTutor} />
      ) : UNIT_3_LESSONS[currentTopic.id] ? (
        <TopicLessonView
          key={currentTopic.id}
          lesson={UNIT_3_LESSONS[currentTopic.id]}
        />
      ) : (
        <div className="space-y-6">
          <section className="bg-white rounded border border-slate-200 p-6 sm:p-8 space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-mono font-semibold text-[#1b3f73]">
                Unit 3 · {currentTopic.groupTitle} · Topic {currentTopic.id}
              </div>
              <h2 className="text-2xl font-bold text-[#102a4c]">
                {currentTopic.id} {currentTopic.title}
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                Dedicated step-by-step derivations and interactive circuits for {currentTopic.id} are coming next. Meanwhile, use the Unit 3 Feedback &amp; Oscillators Lab and Governing Equations below—or revisit Topic 3.1.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectTopic('3.1')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#102a4c] hover:bg-[#1b3f73] rounded transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Open Topic 3.1
              </button>

              <button
                type="button"
                onClick={() =>
                  onAskTutor(
                    `Provide a clear, step-by-step derivation and worked example for Unit 3 Topic ${currentTopic.id}: ${currentTopic.title}.`
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#102a4c] bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded transition-colors whitespace-nowrap"
              >
                ECA Help
              </button>
            </div>
          </section>

          <OtherUnitWorkspace
            unit={unit3Data}
            onAskTutorPrompt={onAskTutor}
            onOpenUnit1={onOpenUnit1}
            showQuiz={false}
          />
        </div>
      )}
    </div>
  );
};
