import React, { useMemo, useState } from 'react';
import { Menu, X, PanelLeft } from 'lucide-react';
import { computeLabMetrics, LabParameters, TabId } from './types/eca';
import { COURSE_UNITS, SidebarSectionId, UnitId } from './data/units';
import { UnitSidebar } from './components/UnitSidebar';
import { SyllabusView } from './components/SyllabusView';
import { PrerequisitesView } from './components/PrerequisitesView';
import { UNIT_1_TOPICS, Unit1TopicStudio } from './components/Unit1TopicStudio';
import { OtherUnitWorkspace } from './components/OtherUnitWorkspace';
import { PrerequisitesQuiz } from './components/PrerequisitesQuiz';
import { LectureNotes } from './components/LectureNotes';
import { DEFAULT_LAB_PARAMS, GainBandwidthLab } from './components/GainBandwidthLab';
import { CouplingGuide } from './components/CouplingGuide';
import { AiCircuitTutor } from './components/AiCircuitTutor';

interface NavTab {
  id: TabId;
  label: string;
  shortLabel: string;
}

const NAV_TABS: NavTab[] = [
  { id: 'quiz', label: 'Prerequisites Quiz', shortLabel: 'Quiz' },
  { id: 'tutor', label: 'AI ECA Tutor', shortLabel: 'AI Tutor' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<SidebarSectionId>('unit-1');
  const [activeTab, setActiveTab] = useState<TabId>('lab');
  const [activeUnit1Topic, setActiveUnit1Topic] = useState<string | null>('1.2');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileUnitsOpen, setMobileUnitsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [labParams, setLabParams] = useState<LabParameters>(DEFAULT_LAB_PARAMS);
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState<string | null>(null);

  const labMetrics = useMemo(() => computeLabMetrics(labParams), [labParams]);
  const activeUnit = useMemo(
    () =>
      COURSE_UNITS.find((u) => u.id === activeSection) ?? COURSE_UNITS[0],
    [activeSection]
  );

  const handleNavigateTab = (tab: TabId) => {
    if (tab !== 'tutor' && activeSection !== 'unit-1') {
      setActiveSection('unit-1');
    }
    setActiveUnit1Topic(null);
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSection = (section: SidebarSectionId) => {
    setActiveSection(section);
    if (section === 'unit-1') {
      setActiveUnit1Topic((prev) => prev ?? '1.1');
    } else {
      setActiveUnit1Topic(null);
    }
    if (activeTab === 'tutor') {
      setActiveTab('lab');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectUnit1Topic = (topicId: string) => {
    setActiveSection('unit-1');
    setActiveUnit1Topic(topicId);
    if (activeTab === 'tutor') {
      setActiveTab('lab');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenUnitFromSyllabus = (unitId: UnitId) => {
    setActiveSection(unitId);
    if (unitId === 'unit-1') {
      setActiveUnit1Topic('1.1');
      setActiveTab('lab');
    } else {
      setActiveUnit1Topic(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskTutorPrompt = (prompt: string) => {
    setPendingTutorPrompt(prompt);
    setActiveUnit1Topic(null);
    setActiveTab('tutor');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskTutorWithLab = () => {
    handleAskTutorPrompt(
      `Look at my current Gain & Bandwidth Lab circuit (RC1 = ${labParams.rc1} kΩ, Ri2 = ${labParams.ri2} kΩ, gm1 = ${labParams.gm1} mA/V, n = ${labParams.stages} stages). Can you walk me step-by-step through why my loaded Stage 1 gain dropped by ${labMetrics.loadingLossDb.toFixed(1)} dB and how bandwidth shrinkage affects fH(${labParams.stages})?`
    );
  };

  const showTutorView = activeTab === 'tutor';
  const showSyllabusView = activeSection === 'syllabus' && !showTutorView;
  const showPrerequisitesView =
    activeSection === 'prerequisites' && !showTutorView;
  const showUnit1TopicStudio =
    activeSection === 'unit-1' && Boolean(activeUnit1Topic) && !showTutorView;
  const showUnit1LegacyTabs =
    activeSection === 'unit-1' && !activeUnit1Topic && !showTutorView;

  const activeTopicTitle = useMemo(() => {
    if (!activeUnit1Topic) return null;
    const found = UNIT_1_TOPICS.find((t) => t.id === activeUnit1Topic);
    return found ? `${found.id} ${found.title}` : null;
  }, [activeUnit1Topic]);

  return (
    <div className="min-h-screen flex flex-col bg-blueprint-grid text-slate-900">
      {/* Dark Slate/Navy Academic Engineering Header (3-Zone Top Bar Contract) */}
      <header className="sticky top-0 z-30 bg-blueprint-dark text-white border-b border-slate-800">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelectUnit1Topic('1.1')}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-400"
          >
            ECA Studio
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Tabs */}
          <nav
            aria-label="Course sections"
            className="hidden xl:flex items-center gap-6 h-full"
          >
            {NAV_TABS.map((tab) => {
              const isActive =
                (tab.id === 'tutor' && showTutorView) ||
                (showUnit1LegacyTabs && activeTab === tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleNavigateTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative h-full inline-flex items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-400 ${
                    isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Medium-screen compact single-line nav */}
          <nav
            aria-label="Course sections compact"
            className="hidden md:flex xl:hidden items-center gap-5 h-full"
          >
            {NAV_TABS.map((tab) => {
              const isActive =
                (tab.id === 'tutor' && showTutorView) ||
                (showUnit1LegacyTabs && activeTab === tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleNavigateTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative h-full inline-flex items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.shortLabel}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                showTutorView
                  ? handleSelectUnit1Topic('1.1')
                  : handleNavigateTab('tutor')
              }
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
            >
              {showTutorView ? 'Topic 1.1 Studio' : 'Ask AI Tutor'}
            </button>

            <button
              type="button"
              onClick={() => setMobileUnitsOpen(true)}
              aria-label="Open course units panel"
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <PanelLeft className="w-4 h-4" />
              Units
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-200 hover:bg-slate-800 transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile course navigation"
            className="md:hidden border-t border-slate-800 bg-slate-900 px-4 py-3 space-y-1"
          >
            {NAV_TABS.map((tab) => {
              const isActive =
                (tab.id === 'tutor' && showTutorView) ||
                (showUnit1LegacyTabs && activeTab === tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleNavigateTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Split Shell: Left Units Panel + Active Content Area */}
      <div className="flex-1 flex min-w-0 max-w-[1600px] w-full mx-auto">
        <UnitSidebar
          activeSection={activeSection}
          activeUnit1Topic={activeUnit1Topic}
          onSelectSection={handleSelectSection}
          onSelectUnit1Topic={handleSelectUnit1Topic}
          collapsed={sidebarCollapsed}
          onToggleCollapsed={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileUnitsOpen}
          onCloseMobile={() => setMobileUnitsOpen(false)}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          {/* Active Workspace Canvas */}
          <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
            {showTutorView ? (
              <AiCircuitTutor
                labParams={labParams}
                labMetrics={labMetrics}
                pendingPrompt={pendingTutorPrompt}
                onConsumePendingPrompt={() => setPendingTutorPrompt(null)}
              />
            ) : showSyllabusView ? (
              <SyllabusView onOpenUnit={handleOpenUnitFromSyllabus} />
            ) : showPrerequisitesView ? (
              <PrerequisitesView
                onOpenUnit1={() => handleSelectUnit1Topic('1.1')}
              />
            ) : showUnit1TopicStudio && activeUnit1Topic ? (
              <Unit1TopicStudio
                activeTopicId={activeUnit1Topic}
                onSelectTopic={handleSelectUnit1Topic}
                onAskTutor={handleAskTutorPrompt}
              />
            ) : showUnit1LegacyTabs ? (
              <>
                {activeTab === 'quiz' && (
                  <PrerequisitesQuiz
                    onNavigateTab={handleNavigateTab}
                    onOpenUnit1={() => handleSelectUnit1Topic('1.1')}
                  />
                )}
                {activeTab === 'notes' && (
                  <LectureNotes onNavigateTab={handleNavigateTab} />
                )}
                {activeTab === 'lab' && (
                  <GainBandwidthLab
                    params={labParams}
                    metrics={labMetrics}
                    onChangeParams={setLabParams}
                    onAskTutorWithLab={handleAskTutorWithLab}
                  />
                )}
                {activeTab === 'coupling' && (
                  <CouplingGuide onNavigateTab={handleNavigateTab} />
                )}
              </>
            ) : (
              <OtherUnitWorkspace
                unit={activeUnit}
                onAskTutorPrompt={handleAskTutorPrompt}
                onOpenUnit1={() => handleSelectUnit1Topic('1.1')}
              />
            )}
          </main>

          {/* Quiet Academic Footer */}
          <footer className="bg-white border-t border-slate-200 mt-auto">
            <div className="px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
              <div>
                Electronic Circuit Analysis (ECA) ·{' '}
                {showSyllabusView
                  ? 'Course Syllabus'
                  : showPrerequisitesView
                  ? 'Course Prerequisites'
                  : showUnit1TopicStudio && activeTopicTitle
                  ? `Unit 1 · Topic ${activeTopicTitle}`
                  : `${activeUnit.code}: ${activeUnit.title}`}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => handleSelectUnit1Topic('1.1')}
                  className={`hover:text-slate-900 transition-colors whitespace-nowrap ${
                    showUnit1TopicStudio ? 'font-semibold text-indigo-700' : ''
                  }`}
                >
                  Topic 1.1
                </button>
                {NAV_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleNavigateTab(tab.id)}
                    className={`hover:text-slate-900 transition-colors whitespace-nowrap ${
                      (tab.id === 'tutor' && showTutorView) ||
                      (showUnit1LegacyTabs && activeTab === tab.id)
                        ? 'font-semibold text-indigo-700'
                        : ''
                    }`}
                  >
                    {tab.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
