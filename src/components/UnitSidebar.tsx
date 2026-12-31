import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Info,
  Mail,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  User,
  X,
} from 'lucide-react';
import { COURSE_UNITS, CourseUnit, InfoPageId, SidebarSectionId } from '../data/units';
import { UNIT_1_QUIZ_TOPIC_ID, UNIT_1_TOPICS } from './Unit1TopicStudio';
import { UNIT_2_QUIZ_TOPIC_ID, UNIT_2_TOPICS } from './Unit2TopicStudio';
import { UNIT_3_QUIZ_TOPIC_ID, UNIT_3_TOPICS } from './Unit3TopicStudio';
import { UNIT_4_QUIZ_TOPIC_ID, UNIT_4_TOPICS } from './Unit4TopicStudio';
import { UNIT_5_QUIZ_TOPIC_ID, UNIT_5_TOPICS } from './Unit5TopicStudio';
import { PREREQ_MODULES, PrereqModuleId } from './PrerequisitesView';
import { MathFormula } from './MathFormula';

interface UnitSidebarProps {
  activeSection: SidebarSectionId;
  activeUnit1Topic: string | null;
  activeUnit2Topic: string | null;
  activeUnit3Topic: string | null;
  activeUnit4Topic: string | null;
  activeUnit5Topic: string | null;
  activePrereqModule: PrereqModuleId;
  onSelectSection: (section: SidebarSectionId) => void;
  onSelectUnit1Topic: (topicId: string) => void;
  onSelectUnit2Topic: (topicId: string) => void;
  onSelectUnit3Topic: (topicId: string) => void;
  onSelectUnit4Topic: (topicId: string) => void;
  onSelectUnit5Topic: (topicId: string) => void;
  onSelectPrereqModule: (moduleId: PrereqModuleId) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  projectorMode?: boolean;
}

export const UnitSidebar: React.FC<UnitSidebarProps> = ({
  activeSection,
  activeUnit1Topic,
  activeUnit2Topic,
  activeUnit3Topic,
  activeUnit4Topic,
  activeUnit5Topic,
  activePrereqModule,
  onSelectSection,
  onSelectUnit1Topic,
  onSelectUnit2Topic,
  onSelectUnit3Topic,
  onSelectUnit4Topic,
  onSelectUnit5Topic,
  onSelectPrereqModule,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
  projectorMode = false,
}) => {
  const [prereqTopicsOpen, setPrereqTopicsOpen] = useState(true);
  const [unit1TopicsOpen, setUnit1TopicsOpen] = useState(true);
  const [unit2TopicsOpen, setUnit2TopicsOpen] = useState(true);
  const [unit3TopicsOpen, setUnit3TopicsOpen] = useState(true);
  const [unit4TopicsOpen, setUnit4TopicsOpen] = useState(true);
  const [unit5TopicsOpen, setUnit5TopicsOpen] = useState(true);

  const handlePickSection = (section: SidebarSectionId) => {
    onSelectSection(section);
    if (section === 'unit-1') {
      setUnit1TopicsOpen(true);
    } else if (section === 'unit-2') {
      setUnit2TopicsOpen(true);
    } else if (section === 'unit-3') {
      setUnit3TopicsOpen(true);
    } else if (section === 'unit-4') {
      setUnit4TopicsOpen(true);
    } else if (section === 'unit-5') {
      setUnit5TopicsOpen(true);
    } else if (section === 'prerequisites') {
      setPrereqTopicsOpen(true);
    }
    onCloseMobile();
  };

  const handlePickPrereqModule = (moduleId: PrereqModuleId) => {
    onSelectPrereqModule(moduleId);
    onCloseMobile();
  };

  const handlePickTopic = (topicId: string) => {
    onSelectUnit1Topic(topicId);
    onCloseMobile();
  };

  const handlePickUnit2Topic = (topicId: string) => {
    onSelectUnit2Topic(topicId);
    onCloseMobile();
  };

  const handlePickUnit3Topic = (topicId: string) => {
    onSelectUnit3Topic(topicId);
    onCloseMobile();
  };

  const handlePickUnit4Topic = (topicId: string) => {
    onSelectUnit4Topic(topicId);
    onCloseMobile();
  };

  const handlePickUnit5Topic = (topicId: string) => {
    onSelectUnit5Topic(topicId);
    onCloseMobile();
  };

  const isSyllabusActive = activeSection === 'syllabus';
  const isPrerequisitesActive = activeSection === 'prerequisites';

  const renderNavList = (compact: boolean) => (
    <ul className="space-y-1" role="list">
      {/* Syllabus */}
      <li>
        {compact ? (
          <button
            type="button"
            onClick={() => handlePickSection('syllabus')}
            title="Course Syllabus (Units 1–5)"
            aria-current={isSyllabusActive ? 'page' : undefined}
            className={`w-full h-10 rounded flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
              isSyllabusActive
                ? 'bg-[#102a4c] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handlePickSection('syllabus')}
            aria-current={isSyllabusActive ? 'page' : undefined}
            className={`w-full text-left rounded px-3.5 py-2.5 transition-colors border focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
              isSyllabusActive
                ? 'bg-[#eef3f9] border-[#1b3f73] text-[#102a4c]'
                : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
            }`}
          >
            <span className="text-sm font-semibold">Syllabus</span>
          </button>
        )}
      </li>

      {/* Prerequisites */}
      <li className="space-y-1">
        {compact ? (
          <button
            type="button"
            onClick={() => handlePickSection('prerequisites')}
            title="Course Prerequisites"
            aria-current={isPrerequisitesActive ? 'page' : undefined}
            className={`w-full h-10 rounded flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
              isPrerequisitesActive
                ? 'bg-[#102a4c] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
          </button>
        ) : (
          <>
            <div
              className={`rounded transition-colors border flex items-center ${
                isPrerequisitesActive
                  ? 'bg-[#eef3f9] border-[#1b3f73] text-[#102a4c]'
                  : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
              }`}
            >
              <button
                type="button"
                onClick={() => handlePickSection('prerequisites')}
                aria-current={isPrerequisitesActive ? 'page' : undefined}
                className="flex-1 text-left px-3.5 py-2.5 focus-visible:outline-2 focus-visible:outline-[#102a4c]"
              >
                <span className="text-sm font-semibold">Prerequisites</span>
              </button>
              <button
                type="button"
                onClick={() => setPrereqTopicsOpen((prev) => !prev)}
                aria-expanded={prereqTopicsOpen}
                aria-label={
                  prereqTopicsOpen
                    ? 'Collapse Prerequisites contents'
                    : 'Expand Prerequisites contents'
                }
                className="mr-2 p-1.5 rounded text-slate-500 hover:text-[#102a4c] hover:bg-slate-200/70 transition-colors shrink-0"
              >
                {prereqTopicsOpen ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            </div>

            {prereqTopicsOpen && (
              <ul
                aria-label="Prerequisites Contents"
                className="pl-2 pr-0.5 py-1 space-y-0.5"
              >
                {PREREQ_MODULES.map((mod) => {
                  const isModActive =
                    isPrerequisitesActive && activePrereqModule === mod.id;
                  return (
                    <li key={mod.id}>
                      <button
                        type="button"
                        onClick={() => handlePickPrereqModule(mod.id)}
                        aria-current={isModActive ? 'page' : undefined}
                        className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-start gap-2 focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                          isModActive
                            ? 'bg-[#102a4c] text-white font-semibold'
                            : 'text-slate-800 hover:bg-slate-100 hover:text-[#102a4c] font-medium'
                        }`}
                      >
                        <span
                          className={`font-mono tabular-nums shrink-0 w-7 ${
                            isModActive
                              ? 'text-blue-200'
                              : 'text-[#1b3f73] font-semibold'
                          }`}
                        >
                          {mod.shortCode}
                        </span>
                        <span className="leading-snug flex-1 line-clamp-2">
                          {mod.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </li>

      {/* Separator */}
      <li aria-hidden="true" className="py-1.5">
        <div className="border-t border-slate-200" />
      </li>

      {/* Units 1 to 5 */}
      {COURSE_UNITS.map((unit: CourseUnit) => {
        const isActive = unit.id === activeSection;
        const isUnit1 = unit.id === 'unit-1';
        const isUnit2 = unit.id === 'unit-2';
        const isUnit3 = unit.id === 'unit-3';
        const isUnit4 = unit.id === 'unit-4';
        const isUnit5 = unit.id === 'unit-5';

        if (compact) {
          return (
            <li key={unit.id}>
              <button
                type="button"
                onClick={() => handlePickSection(unit.id)}
                title={`${unit.code}: ${unit.title}`}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full h-10 rounded font-mono text-xs font-semibold flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                  isActive
                    ? 'bg-[#102a4c] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                U{unit.unitNumber}
              </button>
            </li>
          );
        }

        return (
          <li key={unit.id} className="space-y-1">
            <div
              className={`rounded transition-colors border ${
                isActive
                  ? 'bg-[#eef3f9] border-[#1b3f73] text-[#102a4c]'
                  : 'bg-transparent border-transparent text-slate-700 hover:bg-slate-50 hover:border-slate-200'
              }`}
            >
              <div className="flex items-start">
                <button
                  type="button"
                  onClick={() => handlePickSection(unit.id)}
                  aria-current={
                    isActive &&
                    !(isUnit1
                      ? activeUnit1Topic
                      : isUnit2
                      ? activeUnit2Topic
                      : isUnit3
                      ? activeUnit3Topic
                      : isUnit4
                      ? activeUnit4Topic
                      : isUnit5
                      ? activeUnit5Topic
                      : false)
                      ? 'page'
                      : undefined
                  }
                  className="flex-1 text-left px-3.5 py-2.5 focus-visible:outline-2 focus-visible:outline-[#102a4c]"
                >
                  <div
                    className={`text-xs font-mono font-semibold ${
                      isActive ? 'text-[#1b3f73]' : 'text-slate-500'
                    }`}
                  >
                    {unit.code}
                  </div>
                  <div
                    className={`mt-0.5 text-sm leading-snug ${
                      isActive
                        ? 'font-bold text-[#102a4c]'
                        : 'font-semibold text-slate-800'
                    }`}
                  >
                    {unit.title}
                  </div>
                </button>

                {isUnit1 && (
                  <button
                    type="button"
                    onClick={() => setUnit1TopicsOpen((prev) => !prev)}
                    aria-expanded={unit1TopicsOpen}
                    aria-label={
                      unit1TopicsOpen
                        ? 'Collapse Unit 1 topics'
                        : 'Expand Unit 1 topics'
                    }
                    className="mt-2 mr-2 p-1.5 rounded text-slate-500 hover:text-[#102a4c] hover:bg-slate-200/70 transition-colors shrink-0"
                  >
                    {unit1TopicsOpen ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                )}

                {isUnit2 && (
                  <button
                    type="button"
                    onClick={() => setUnit2TopicsOpen((prev) => !prev)}
                    aria-expanded={unit2TopicsOpen}
                    aria-label={
                      unit2TopicsOpen
                        ? 'Collapse Unit 2 topics'
                        : 'Expand Unit 2 topics'
                    }
                    className="mt-2 mr-2 p-1.5 rounded text-slate-500 hover:text-[#102a4c] hover:bg-slate-200/70 transition-colors shrink-0"
                  >
                    {unit2TopicsOpen ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                )}

                {isUnit3 && (
                  <button
                    type="button"
                    onClick={() => setUnit3TopicsOpen((prev) => !prev)}
                    aria-expanded={unit3TopicsOpen}
                    aria-label={
                      unit3TopicsOpen
                        ? 'Collapse Unit 3 topics'
                        : 'Expand Unit 3 topics'
                    }
                    className="mt-2 mr-2 p-1.5 rounded text-slate-500 hover:text-[#102a4c] hover:bg-slate-200/70 transition-colors shrink-0"
                  >
                    {unit3TopicsOpen ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                )}

                {isUnit4 && (
                  <button
                    type="button"
                    onClick={() => setUnit4TopicsOpen((prev) => !prev)}
                    aria-expanded={unit4TopicsOpen}
                    aria-label={
                      unit4TopicsOpen
                        ? 'Collapse Unit 4 topics'
                        : 'Expand Unit 4 topics'
                    }
                    className="mt-2 mr-2 p-1.5 rounded text-slate-500 hover:text-[#102a4c] hover:bg-slate-200/70 transition-colors shrink-0"
                  >
                    {unit4TopicsOpen ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                )}

                {isUnit5 && (
                  <button
                    type="button"
                    onClick={() => setUnit5TopicsOpen((prev) => !prev)}
                    aria-expanded={unit5TopicsOpen}
                    aria-label={
                      unit5TopicsOpen
                        ? 'Collapse Unit 5 topics'
                        : 'Expand Unit 5 topics'
                    }
                    className="mt-2 mr-2 p-1.5 rounded text-slate-500 hover:text-[#102a4c] hover:bg-slate-200/70 transition-colors shrink-0"
                  >
                    {unit5TopicsOpen ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Expandable Unit 1 Topic-Wise Sub-List */}
            {isUnit1 && unit1TopicsOpen && (
              <ul
                aria-label="Unit 1 Topics"
                className="pl-2 pr-0.5 py-1 space-y-0.5"
              >
                {UNIT_1_TOPICS.map((topic) => {
                  const isTopicActive =
                    activeSection === 'unit-1' && activeUnit1Topic === topic.id;

                  return (
                    <li key={topic.id}>
                      <button
                        type="button"
                        onClick={() => handlePickTopic(topic.id)}
                        aria-current={isTopicActive ? 'page' : undefined}
                        className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-start gap-2 focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                          isTopicActive
                            ? 'bg-[#102a4c] text-white font-semibold'
                            : topic.implemented
                            ? 'text-slate-800 hover:bg-slate-100 hover:text-[#102a4c] font-medium'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                        }`}
                      >
                        <span
                          className={`font-mono tabular-nums shrink-0 w-7 ${
                            isTopicActive
                              ? 'text-blue-200'
                              : topic.implemented
                              ? 'text-[#1b3f73] font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          {topic.id}
                        </span>
                        <span className="leading-snug flex-1 line-clamp-2">
                          {topic.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
                <li className="pt-1 mt-1 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => handlePickTopic(UNIT_1_QUIZ_TOPIC_ID)}
                    aria-current={
                      activeSection === 'unit-1' &&
                      activeUnit1Topic === UNIT_1_QUIZ_TOPIC_ID
                        ? 'page'
                        : undefined
                    }
                    className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                      activeSection === 'unit-1' &&
                      activeUnit1Topic === UNIT_1_QUIZ_TOPIC_ID
                        ? 'bg-[#102a4c] text-white font-semibold'
                        : 'text-[#1b3f73] hover:bg-[#eef3f9] hover:text-[#102a4c] font-semibold'
                    }`}
                  >
                    <span
                      className={`font-mono shrink-0 w-7 ${
                        activeSection === 'unit-1' &&
                        activeUnit1Topic === UNIT_1_QUIZ_TOPIC_ID
                          ? 'text-blue-200'
                          : 'text-[#1b3f73]'
                      }`}
                    >
                      Quiz
                    </span>
                    <span className="leading-snug flex-1 truncate">
                      Unit 1 Assessment (15 MCQs)
                    </span>
                  </button>
                </li>
              </ul>
            )}

            {/* Expandable Unit 2 Topic-Wise Sub-List */}
            {isUnit2 && unit2TopicsOpen && (
              <ul
                aria-label="Unit 2 Topics"
                className="pl-2 pr-0.5 py-1 space-y-0.5"
              >
                {UNIT_2_TOPICS.map((topic) => {
                  const isTopicActive =
                    activeSection === 'unit-2' && activeUnit2Topic === topic.id;

                  return (
                    <li key={topic.id}>
                      <button
                        type="button"
                        onClick={() => handlePickUnit2Topic(topic.id)}
                        aria-current={isTopicActive ? 'page' : undefined}
                        className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-start gap-2 focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                          isTopicActive
                            ? 'bg-[#102a4c] text-white font-semibold'
                            : topic.implemented
                            ? 'text-slate-800 hover:bg-slate-100 hover:text-[#102a4c] font-medium'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                        }`}
                      >
                        <span
                          className={`font-mono tabular-nums shrink-0 w-7 ${
                            isTopicActive
                              ? 'text-blue-200'
                              : topic.implemented
                              ? 'text-[#1b3f73] font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          {topic.id}
                        </span>
                        <span className="leading-snug flex-1 line-clamp-2">
                          {topic.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
                <li className="pt-1 mt-1 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => handlePickUnit2Topic(UNIT_2_QUIZ_TOPIC_ID)}
                    aria-current={
                      activeSection === 'unit-2' &&
                      activeUnit2Topic === UNIT_2_QUIZ_TOPIC_ID
                        ? 'page'
                        : undefined
                    }
                    className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                      activeSection === 'unit-2' &&
                      activeUnit2Topic === UNIT_2_QUIZ_TOPIC_ID
                        ? 'bg-[#102a4c] text-white font-semibold'
                        : 'text-[#1b3f73] hover:bg-[#eef3f9] hover:text-[#102a4c] font-semibold'
                    }`}
                  >
                    <span
                      className={`font-mono shrink-0 w-7 ${
                        activeSection === 'unit-2' &&
                        activeUnit2Topic === UNIT_2_QUIZ_TOPIC_ID
                          ? 'text-blue-200'
                          : 'text-[#1b3f73]'
                      }`}
                    >
                      Quiz
                    </span>
                    <span className="leading-snug flex-1 truncate">
                      Unit 2 Assessment (15 MCQs)
                    </span>
                  </button>
                </li>
              </ul>
            )}

            {/* Expandable Unit 3 Topic-Wise Sub-List */}
            {isUnit3 && unit3TopicsOpen && (
              <ul
                aria-label="Unit 3 Topics"
                className="pl-2 pr-0.5 py-1 space-y-0.5"
              >
                {UNIT_3_TOPICS.map((topic) => {
                  const isTopicActive =
                    activeSection === 'unit-3' && activeUnit3Topic === topic.id;

                  return (
                    <li key={topic.id}>
                      <button
                        type="button"
                        onClick={() => handlePickUnit3Topic(topic.id)}
                        aria-current={isTopicActive ? 'page' : undefined}
                        className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-start gap-2 focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                          isTopicActive
                            ? 'bg-[#102a4c] text-white font-semibold'
                            : topic.implemented
                            ? 'text-slate-800 hover:bg-slate-100 hover:text-[#102a4c] font-medium'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                        }`}
                      >
                        <span
                          className={`font-mono tabular-nums shrink-0 w-7 ${
                            isTopicActive
                              ? 'text-blue-200'
                              : topic.implemented
                              ? 'text-[#1b3f73] font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          {topic.id}
                        </span>
                        <span className="leading-snug flex-1 line-clamp-2">
                          {topic.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
                <li className="pt-1 mt-1 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => handlePickUnit3Topic(UNIT_3_QUIZ_TOPIC_ID)}
                    aria-current={
                      activeSection === 'unit-3' &&
                      activeUnit3Topic === UNIT_3_QUIZ_TOPIC_ID
                        ? 'page'
                        : undefined
                    }
                    className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                      activeSection === 'unit-3' &&
                      activeUnit3Topic === UNIT_3_QUIZ_TOPIC_ID
                        ? 'bg-[#102a4c] text-white font-semibold'
                        : 'text-[#1b3f73] hover:bg-[#eef3f9] hover:text-[#102a4c] font-semibold'
                    }`}
                  >
                    <span
                      className={`font-mono shrink-0 w-7 ${
                        activeSection === 'unit-3' &&
                        activeUnit3Topic === UNIT_3_QUIZ_TOPIC_ID
                          ? 'text-blue-200'
                          : 'text-[#1b3f73]'
                      }`}
                    >
                      Quiz
                    </span>
                    <span className="leading-snug flex-1 truncate">
                      Unit 3 Assessment (15 MCQs)
                    </span>
                  </button>
                </li>
              </ul>
            )}

            {/* Expandable Unit 4 Topic-Wise Sub-List */}
            {isUnit4 && unit4TopicsOpen && (
              <ul
                aria-label="Unit 4 Topics"
                className="pl-2 pr-0.5 py-1 space-y-0.5"
              >
                {UNIT_4_TOPICS.map((topic) => {
                  const isTopicActive =
                    activeSection === 'unit-4' && activeUnit4Topic === topic.id;

                  return (
                    <li key={topic.id}>
                      <button
                        type="button"
                        onClick={() => handlePickUnit4Topic(topic.id)}
                        aria-current={isTopicActive ? 'page' : undefined}
                        className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-start gap-2 focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                          isTopicActive
                            ? 'bg-[#102a4c] text-white font-semibold'
                            : topic.implemented
                            ? 'text-slate-800 hover:bg-slate-100 hover:text-[#102a4c] font-medium'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                        }`}
                      >
                        <span
                          className={`font-mono tabular-nums shrink-0 w-7 ${
                            isTopicActive
                              ? 'text-blue-200'
                              : topic.implemented
                              ? 'text-[#1b3f73] font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          {topic.id}
                        </span>
                        <span className="leading-snug flex-1 line-clamp-2">
                          {topic.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
                <li className="pt-1 mt-1 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => handlePickUnit4Topic(UNIT_4_QUIZ_TOPIC_ID)}
                    aria-current={
                      activeSection === 'unit-4' &&
                      activeUnit4Topic === UNIT_4_QUIZ_TOPIC_ID
                        ? 'page'
                        : undefined
                    }
                    className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                      activeSection === 'unit-4' &&
                      activeUnit4Topic === UNIT_4_QUIZ_TOPIC_ID
                        ? 'bg-[#102a4c] text-white font-semibold'
                        : 'text-[#1b3f73] hover:bg-[#eef3f9] hover:text-[#102a4c] font-semibold'
                    }`}
                  >
                    <span
                      className={`font-mono shrink-0 w-7 ${
                        activeSection === 'unit-4' &&
                        activeUnit4Topic === UNIT_4_QUIZ_TOPIC_ID
                          ? 'text-blue-200'
                          : 'text-[#1b3f73]'
                      }`}
                    >
                      Quiz
                    </span>
                    <span className="leading-snug flex-1 truncate">
                      Unit 4 Assessment (15 MCQs)
                    </span>
                  </button>
                </li>
              </ul>
            )}

            {/* Expandable Unit 5 Topic-Wise Sub-List */}
            {isUnit5 && unit5TopicsOpen && (
              <ul
                aria-label="Unit 5 Topics"
                className="pl-2 pr-0.5 py-1 space-y-0.5"
              >
                {UNIT_5_TOPICS.map((topic) => {
                  const isTopicActive =
                    activeSection === 'unit-5' && activeUnit5Topic === topic.id;

                  return (
                    <li key={topic.id}>
                      <button
                        type="button"
                        onClick={() => handlePickUnit5Topic(topic.id)}
                        aria-current={isTopicActive ? 'page' : undefined}
                        className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-start gap-2 focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                          isTopicActive
                            ? 'bg-[#102a4c] text-white font-semibold'
                            : topic.implemented
                            ? 'text-slate-800 hover:bg-slate-100 hover:text-[#102a4c] font-medium'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                        }`}
                      >
                        <span
                          className={`font-mono tabular-nums shrink-0 w-7 ${
                            isTopicActive
                              ? 'text-blue-200'
                              : topic.implemented
                              ? 'text-[#1b3f73] font-semibold'
                              : 'text-slate-400'
                          }`}
                        >
                          {topic.id}
                        </span>
                        <span className="leading-snug flex-1 line-clamp-2">
                          {topic.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
                <li className="pt-1 mt-1 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => handlePickUnit5Topic(UNIT_5_QUIZ_TOPIC_ID)}
                    aria-current={
                      activeSection === 'unit-5' &&
                      activeUnit5Topic === UNIT_5_QUIZ_TOPIC_ID
                        ? 'page'
                        : undefined
                    }
                    className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                      activeSection === 'unit-5' &&
                      activeUnit5Topic === UNIT_5_QUIZ_TOPIC_ID
                        ? 'bg-[#102a4c] text-white font-semibold'
                        : 'text-[#1b3f73] hover:bg-[#eef3f9] hover:text-[#102a4c] font-semibold'
                    }`}
                  >
                    <span
                      className={`font-mono shrink-0 w-7 ${
                        activeSection === 'unit-5' &&
                        activeUnit5Topic === UNIT_5_QUIZ_TOPIC_ID
                          ? 'text-blue-200'
                          : 'text-[#1b3f73]'
                      }`}
                    >
                      Quiz
                    </span>
                    <span className="leading-snug flex-1 truncate">
                      Unit 5 Assessment (15 MCQs)
                    </span>
                  </button>
                </li>
              </ul>
            )}
          </li>
        );
      })}

      {/* Separator */}
      <li aria-hidden="true" className="py-1.5">
        <div className="border-t border-slate-200" />
      </li>

      {/* Academic Information & Policies */}
      {!compact && (
        <li className="px-3.5 pt-1 pb-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
          Information &amp; Policies
        </li>
      )}

      {(
        [
          { id: 'about-eca' as InfoPageId, label: 'About ECA', icon: Info },
          { id: 'about-author' as InfoPageId, label: 'About the Author', icon: User },
          { id: 'contact-feedback' as InfoPageId, label: 'Contact & Feedback', icon: Mail },
          { id: 'privacy-policy' as InfoPageId, label: 'Website Policies', icon: Shield },
        ]
      ).map((item) => {
        const Icon = item.icon;
        const isPolicyGroup =
          item.id === 'privacy-policy' &&
          (activeSection === 'privacy-policy' ||
            activeSection === 'terms-of-use' ||
            activeSection === 'educational-disclaimer' ||
            activeSection === 'copyright-info');
        const isActive = activeSection === item.id || isPolicyGroup;

        if (compact) {
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => handlePickSection(item.id)}
                title={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full h-10 rounded flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                  isActive
                    ? 'bg-[#102a4c] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            </li>
          );
        }

        return (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => handlePickSection(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full text-left rounded px-3.5 py-2 text-xs font-semibold flex items-center gap-2.5 transition-colors border focus-visible:outline-2 focus-visible:outline-[#102a4c] ${
                isActive
                  ? 'bg-[#eef3f9] border-[#1b3f73] text-[#102a4c]'
                  : 'bg-transparent border-transparent text-slate-700 hover:bg-slate-50 hover:border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0 text-[#1b3f73]" />
              <span>{item.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Desktop Left Units Panel */}
      {!projectorMode && (
        <aside
          aria-label="Course Syllabus and Units Navigation"
          className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-slate-200 transition-[width] duration-200 ease-out sticky top-16 h-[calc(100vh-4rem)] ${
            collapsed ? 'w-[72px]' : 'w-[264px]'
          }`}
        >
        <div
          className={`flex items-center border-b border-slate-200 h-14 px-3.5 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#102a4c] truncate">
                Course Contents
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                Units 1–5
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? 'Expand units panel' : 'Collapse units panel'}
            title={collapsed ? 'Expand units panel' : 'Collapse units panel'}
            className="p-2 rounded text-slate-500 hover:text-[#102a4c] hover:bg-slate-100 transition-colors shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">{renderNavList(collapsed)}</div>

        {!collapsed && (
          <div className="border-t border-slate-200 px-4 py-3 text-[11px] text-slate-600 bg-slate-50">
            <div className="font-semibold text-[#102a4c]">Standard Constants</div>
            <div className="mt-0.5 font-mono">
              <MathFormula formula="VT = 26 mV" className="text-slate-700" /> · 300 K · Si BJT
            </div>
          </div>
        )}
        </aside>
      )}

      {/* Slide-Over Left Units Drawer (Mobile/Tablet, or anytime in Projector Mode) */}
      {mobileOpen && (
        <div
          className={`fixed inset-0 z-50 flex ${projectorMode ? '' : 'lg:hidden'}`}
          role="dialog"
          aria-modal="true"
          aria-label="Select Syllabus or Course Unit"
        >
          <div
            className="fixed inset-0 bg-slate-950/45"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[296px] max-w-[85vw] bg-white h-full flex flex-col border-r border-slate-300">
            <div className="flex items-center justify-between px-4 h-14 border-b border-slate-200">
              <div>
                <div className="text-sm font-bold text-[#102a4c]">
                  Course Contents
                </div>
                <div className="text-xs text-slate-500">
                  Electronic Circuit Analysis
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close units panel"
                className="p-2 rounded text-slate-500 hover:text-[#102a4c] hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">{renderNavList(false)}</div>
          </aside>
        </div>
      )}
    </>
  );
};
