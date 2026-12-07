import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { COURSE_UNITS, CourseUnit, SidebarSectionId } from '../data/units';
import { UNIT_1_TOPICS } from './Unit1TopicStudio';
import { MathFormula } from './MathFormula';

interface UnitSidebarProps {
  activeSection: SidebarSectionId;
  activeUnit1Topic: string | null;
  onSelectSection: (section: SidebarSectionId) => void;
  onSelectUnit1Topic: (topicId: string) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  projectorMode?: boolean;
}

export const UnitSidebar: React.FC<UnitSidebarProps> = ({
  activeSection,
  activeUnit1Topic,
  onSelectSection,
  onSelectUnit1Topic,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
  projectorMode = false,
}) => {
  const [unit1TopicsOpen, setUnit1TopicsOpen] = useState(true);

  const handlePickSection = (section: SidebarSectionId) => {
    onSelectSection(section);
    if (section === 'unit-1') {
      setUnit1TopicsOpen(true);
    }
    onCloseMobile();
  };

  const handlePickTopic = (topicId: string) => {
    onSelectUnit1Topic(topicId);
    onCloseMobile();
  };

  const isSyllabusActive = activeSection === 'syllabus';
  const isPrerequisitesActive = activeSection === 'prerequisites';

  const renderNavList = (compact: boolean) => (
    <ul className="space-y-1.5" role="list">
      {/* Syllabus Tab placed right before Unit 1 */}
      <li>
        {compact ? (
          <button
            type="button"
            onClick={() => handlePickSection('syllabus')}
            title="Course Syllabus (Units 1–5)"
            aria-current={isSyllabusActive ? 'page' : undefined}
            className={`w-full h-11 rounded-lg flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${
              isSyllabusActive
                ? 'bg-emerald-600 text-white'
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
            className={`w-full text-left rounded-lg px-3.5 py-3 transition-colors border focus-visible:outline-2 focus-visible:outline-indigo-600 ${
              isSyllabusActive
                ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
                : 'bg-slate-50/70 border-slate-200/70 text-slate-800 hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                  isSyllabusActive ? 'text-emerald-900' : 'text-slate-900'
                }`}
              >
                <BookOpen className="w-4 h-4 text-emerald-600 shrink-0" />
                Syllabus
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                Copy-Ready
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Units 1–5 syllabus, textbooks &amp; references
            </p>
          </button>
        )}
      </li>

      {/* Prerequisites Tab placed directly below Syllabus */}
      <li>
        {compact ? (
          <button
            type="button"
            onClick={() => handlePickSection('prerequisites')}
            title="Course Prerequisites & Signal Models"
            aria-current={isPrerequisitesActive ? 'page' : undefined}
            className={`w-full h-11 rounded-lg flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${
              isPrerequisitesActive
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handlePickSection('prerequisites')}
            aria-current={isPrerequisitesActive ? 'page' : undefined}
            className={`w-full text-left rounded-lg px-3.5 py-3 transition-colors border focus-visible:outline-2 focus-visible:outline-indigo-600 ${
              isPrerequisitesActive
                ? 'bg-sky-50/90 border-sky-200 text-sky-950'
                : 'bg-slate-50/70 border-slate-200/70 text-slate-800 hover:bg-slate-100/80'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                  isPrerequisitesActive ? 'text-sky-900' : 'text-slate-900'
                }`}
              >
                <ClipboardCheck className="w-4 h-4 text-sky-600 shrink-0" />
                Prerequisites
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                Foundations
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Large &amp; small-signal models, circuit laws &amp; topologies
            </p>
          </button>
        )}
      </li>

      {/* Subtle separator between Syllabus/Prerequisites and Units */}
      <li aria-hidden="true" className="py-1">
        <div className="border-t border-slate-200/80" />
      </li>

      {/* Units 1 to 5 */}
      {COURSE_UNITS.map((unit: CourseUnit) => {
        const isActive = unit.id === activeSection;
        const isUnit1 = unit.id === 'unit-1';

        if (compact) {
          return (
            <li key={unit.id}>
              <button
                type="button"
                onClick={() => handlePickSection(unit.id)}
                title={`${unit.code}: ${unit.title}`}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full h-11 rounded-lg font-mono text-xs font-semibold flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                  isActive
                    ? 'bg-indigo-600 text-white'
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
              className={`rounded-lg transition-colors border ${
                isActive
                  ? 'bg-indigo-50/90 border-indigo-200 text-indigo-950'
                  : 'bg-transparent border-transparent text-slate-700 hover:bg-slate-50 hover:border-slate-200/80'
              }`}
            >
              <div className="flex items-start">
                <button
                  type="button"
                  onClick={() => handlePickSection(unit.id)}
                  aria-current={isActive && !activeUnit1Topic ? 'page' : undefined}
                  className="flex-1 text-left px-3.5 py-3 focus-visible:outline-2 focus-visible:outline-indigo-600"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-mono font-semibold ${
                        isActive ? 'text-indigo-700' : 'text-slate-500'
                      }`}
                    >
                      {unit.code}
                    </span>
                    <span
                      className={`text-[11px] ${
                        isActive
                          ? 'text-emerald-700 font-medium'
                          : 'text-slate-400'
                      }`}
                    >
                      {unit.hasFullStudio ? '12 Topics' : 'Notes & Lab'}
                    </span>
                  </div>
                  <div
                    className={`mt-1 text-sm leading-snug ${
                      isActive
                        ? 'font-bold text-slate-900'
                        : 'font-semibold text-slate-800'
                    }`}
                  >
                    {unit.title}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {unit.subtitle}
                  </p>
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
                    className="mt-2.5 mr-2 p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-indigo-100/70 transition-colors shrink-0"
                  >
                    {unit1TopicsOpen ? (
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
                className="pl-2.5 pr-1 py-1 space-y-0.5"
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
                        className={`w-full text-left px-2.5 py-2 rounded-md text-xs transition-colors flex items-start gap-2 focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                          isTopicActive
                            ? 'bg-indigo-600 text-white font-semibold'
                            : topic.implemented
                            ? 'text-slate-800 hover:bg-indigo-50 hover:text-indigo-900 font-medium'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                        }`}
                      >
                        <span
                          className={`font-mono tabular-nums shrink-0 w-7 ${
                            isTopicActive
                              ? 'text-indigo-100'
                              : topic.implemented
                              ? 'text-indigo-600 font-semibold'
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
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Desktop Left Units Panel (hidden in Projector Mode for full-width classroom display) */}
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
              <div className="text-xs font-semibold text-slate-900 truncate">
                Course Units
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                ECA Syllabus · Units 1–5
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? 'Expand units panel' : 'Collapse units panel'}
            title={collapsed ? 'Expand units panel' : 'Collapse units panel'}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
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
          <div className="border-t border-slate-200 px-4 py-3.5 text-[11px] text-slate-500 bg-slate-50/70">
            <div className="font-semibold text-slate-700">Academic Reference</div>
            <div className="mt-0.5 font-mono">
              <MathFormula formula="VT = 26 mV" className="text-slate-600" /> · 300 K · Si BJT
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
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[296px] max-w-[85vw] bg-white h-full shadow-xl flex flex-col border-r border-slate-200">
            <div className="flex items-center justify-between px-4 h-14 border-b border-slate-200">
              <div>
                <div className="text-sm font-bold text-slate-900">
                  Syllabus &amp; Units
                </div>
                <div className="text-xs text-slate-500">
                  Electronic Circuit Analysis
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close units panel"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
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
