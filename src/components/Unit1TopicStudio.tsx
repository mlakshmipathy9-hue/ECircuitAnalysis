import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { COURSE_UNITS } from '../data/units';
import { Topic1Introduction } from './Topic1Introduction';
import { Topic2Classification } from './Topic2Classification';
import { Topic3Distortion } from './Topic3Distortion';
import { Topic4CouplingSchemes } from './Topic4CouplingSchemes';
import { Topic5RcCoupledBjt } from './Topic5RcCoupledBjt';
import { Topic6CascadedRcBjt } from './Topic6CascadedRcBjt';
import { Topic7CascodeAmplifier } from './Topic7CascodeAmplifier';
import { Topic8DarlingtonPair } from './Topic8DarlingtonPair';
import { Topic9MosDiffPair } from './Topic9MosDiffPair';
import { Topic10MosDiffSmallSignal } from './Topic10MosDiffSmallSignal';
import { Topic11BjtDiffPair } from './Topic11BjtDiffPair';
import { Topic12DiffNonideal } from './Topic12DiffNonideal';
import { TopicConceptGuide } from './TopicConceptGuide';
import { TopicQuizPanel } from './TopicQuizPanel';
import { TopicDesignProblemsPanel } from './TopicDesignProblemsPanel';

export interface Unit1TopicItem {
  id: string; // e.g. '1.1'..'1.12'
  title: string;
  implemented: boolean;
}

type TopicViewMode = 'guide' | 'studio' | 'quiz' | 'design';

const unit1Data = COURSE_UNITS[0];
const rawTopics = unit1Data.syllabusTopicGroups[0]?.items ?? [];

export const UNIT_1_TOPICS: Unit1TopicItem[] = rawTopics.map((title, idx) => ({
  id: `1.${idx + 1}`,
  title,
  implemented: idx <= 11,
}));

interface Unit1TopicStudioProps {
  activeTopicId: string;
  onSelectTopic: (topicId: string) => void;
  onAskTutor: (prompt: string) => void;
}

export const Unit1TopicStudio: React.FC<Unit1TopicStudioProps> = ({
  activeTopicId,
  onSelectTopic,
  onAskTutor,
}) => {
  const [viewMode, setViewMode] = useState<TopicViewMode>('studio');

  const currentIdx = Math.max(
    0,
    UNIT_1_TOPICS.findIndex((t) => t.id === activeTopicId)
  );
  const currentTopic = UNIT_1_TOPICS[currentIdx] ?? UNIT_1_TOPICS[0];

  return (
    <div className="space-y-6">
      {/* Topic Selector & Academic Section Tabs */}
      <div className="bg-white rounded border border-slate-300 px-4 sm:px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span className="text-xs font-mono font-semibold text-[#102a4c] shrink-0">
            Unit 1
          </span>

          <span aria-hidden="true" className="hidden sm:inline text-slate-300">
            /
          </span>

          <div className="flex items-center gap-2 min-w-0 flex-1 sm:flex-initial">
            <label htmlFor="workspace-topic-select" className="sr-only">
              Select Unit 1 Topic
            </label>
            <select
              id="workspace-topic-select"
              value={currentTopic.id}
              onChange={(e) => onSelectTopic(e.target.value)}
              className="max-w-full sm:max-w-[340px] px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded focus:outline-none focus:border-[#102a4c] truncate"
            >
              {UNIT_1_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} {t.title}
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
            Topic {currentIdx + 1} of {UNIT_1_TOPICS.length}
          </span>
        </div>

        {/* Section Tabs: Theory, Circuit & Lab, Quiz, Numerical Problems */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded self-start lg:self-auto shrink-0"
          role="tablist"
          aria-label="Topic section"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'guide'}
            onClick={() => setViewMode('guide')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'guide'
                ? 'bg-[#102a4c] text-white'
                : 'text-slate-700 hover:text-[#102a4c] hover:bg-white'
            }`}
          >
            Concept Guide
          </button>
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
            aria-selected={viewMode === 'quiz'}
            onClick={() => setViewMode('quiz')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'quiz'
                ? 'bg-[#102a4c] text-white'
                : 'text-slate-700 hover:text-[#102a4c] hover:bg-white'
            }`}
          >
            Quiz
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
      </div>

      {/* Topic Content */}
      {viewMode === 'guide' ? (
        <TopicConceptGuide
          topicId={currentTopic.id}
          topicTitle={currentTopic.title}
          isTopicImplemented={currentTopic.implemented}
          onSwitchToStudio={() => setViewMode('studio')}
        />
      ) : viewMode === 'quiz' ? (
        <TopicQuizPanel
          key={`quiz-${currentTopic.id}`}
          topicId={currentTopic.id}
          topicTitle={currentTopic.title}
          isTopicImplemented={currentTopic.implemented}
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
      ) : currentTopic.id === '1.1' ? (
        <Topic1Introduction onAskTutor={onAskTutor} />
      ) : currentTopic.id === '1.2' ? (
        <Topic2Classification onAskTutor={onAskTutor} />
      ) : currentTopic.id === '1.3' ? (
        <Topic3Distortion onAskTutor={onAskTutor} />
      ) : currentTopic.id === '1.4' ? (
        <Topic4CouplingSchemes onAskTutor={onAskTutor} />
      ) : currentTopic.id === '1.5' ? (
        <Topic5RcCoupledBjt onAskTutor={onAskTutor} />
      ) : currentTopic.id === '1.6' ? (
        <Topic6CascadedRcBjt onAskTutor={onAskTutor} />
      ) : currentTopic.id === '1.7' ? (
        <Topic7CascodeAmplifier onAskTutor={onAskTutor} />
      ) : currentTopic.id === '1.8' ? (
        <Topic8DarlingtonPair onAskTutor={onAskTutor} />
      ) : currentTopic.id === '1.9' ? (
        <Topic9MosDiffPair onAskTutor={onAskTutor} />
      ) : currentTopic.id === '1.10' ? (
        <Topic10MosDiffSmallSignal onAskTutor={onAskTutor} />
      ) : currentTopic.id === '1.11' ? (
        <Topic11BjtDiffPair onAskTutor={onAskTutor} />
      ) : currentTopic.id === '1.12' ? (
        <Topic12DiffNonideal onAskTutor={onAskTutor} />
      ) : (
        <section className="bg-white rounded border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold text-[#102a4c]">
              {currentTopic.id} {currentTopic.title}
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Use the topic selector above to open any Unit 1 topic (1.1–1.12), including Theory, Circuit &amp; Lab, Quiz, and Numerical Problems.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onSelectTopic('1.12')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#102a4c] hover:bg-[#1b3f73] rounded transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Open Topic 1.12
            </button>

            <button
              type="button"
              onClick={() =>
                onAskTutor(
                  `Provide an overview of Unit 1 Topic ${currentTopic.id}: ${currentTopic.title}.`
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#102a4c] bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded transition-colors whitespace-nowrap"
            >
              ECA Help
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
