import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  BookOpenText,
  ClipboardCheck,
  Layers,
  MessageSquare,
  Wrench,
} from 'lucide-react';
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
  implemented: idx <= 10, // Topics 1.1–1.11 implemented; 1.12 queued until user says next topic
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
      {/* Workspace Topic Selector Strip + Concept Guide Tab Switcher */}
      <div className="bg-white rounded-xl border border-slate-200 px-4 sm:px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-indigo-700 shrink-0">
            <BookOpen className="w-4 h-4" />
            <span>Unit 1 Topic Studio</span>
          </div>

          <span aria-hidden="true" className="hidden sm:inline text-slate-300">
            ·
          </span>

          <div className="flex items-center gap-2 min-w-0 flex-1 sm:flex-initial">
            <label htmlFor="workspace-topic-select" className="sr-only">
              Select Unit 1 Topic
            </label>
            <select
              id="workspace-topic-select"
              value={currentTopic.id}
              onChange={(e) => onSelectTopic(e.target.value)}
              className="max-w-full sm:max-w-[320px] px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 truncate"
            >
              {UNIT_1_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} {t.title}
                  {t.implemented ? '' : ' (Upcoming)'}
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
            Topic {currentIdx + 1} of {UNIT_1_TOPICS.length}
          </span>
        </div>

        {/* Per-Topic View Tabs: Concept Guide, Interactive Studio, Quiz, Design Problems */}
        <div
          className="inline-flex flex-wrap items-center gap-0.5 p-1 bg-slate-100 border border-slate-200/80 rounded-lg self-start lg:self-auto shrink-0"
          role="tablist"
          aria-label="Topic workspace mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'guide'}
            onClick={() => setViewMode('guide')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'guide'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpenText className="w-3.5 h-3.5" />
            Concept Guide
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'studio'}
            onClick={() => setViewMode('studio')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'studio'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Interactive Studio
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'quiz'}
            onClick={() => setViewMode('quiz')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'quiz'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            Quiz
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'design'}
            onClick={() => setViewMode('design')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'design'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            Design Problems
          </button>
        </div>
      </div>

      {/* Topic Workspace Content */}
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
      ) : (
        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold text-slate-900">
              {currentTopic.id} {currentTopic.title}
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              This dedicated topic module is queued next in our topic-by-topic course build. Right now Topics{' '}
              <strong className="text-slate-900">1.1–1.11</strong> are complete—say &ldquo;next topic&rdquo; whenever you are ready to build{' '}
              <strong className="text-slate-900">{currentTopic.id} {currentTopic.title}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onSelectTopic('1.11')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Topic 1.11 (The BJT Differential Pair)
            </button>

            <button
              type="button"
              onClick={() =>
                onAskTutor(
                  `Give me a brief Socratic preview of Unit 1 Topic ${currentTopic.id}: ${currentTopic.title}.`
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-lg transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Ask AI Tutor
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
