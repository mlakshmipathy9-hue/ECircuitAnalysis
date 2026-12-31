import React, { useEffect, useMemo, useState } from 'react';
import {
  PanelLeft,
  MonitorPlay,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { computeLabMetrics, LabParameters, TabId } from './types/eca';
import { COURSE_UNITS, InfoPageId, SidebarSectionId, UnitId } from './data/units';
import { UnitSidebar } from './components/UnitSidebar';
import { SyllabusView } from './components/SyllabusView';
import { PrereqModuleId, PrerequisitesView } from './components/PrerequisitesView';
import { Unit1TopicStudio } from './components/Unit1TopicStudio';
import { Unit2TopicStudio } from './components/Unit2TopicStudio';
import { Unit3TopicStudio } from './components/Unit3TopicStudio';
import { Unit4TopicStudio } from './components/Unit4TopicStudio';
import { Unit5TopicStudio } from './components/Unit5TopicStudio';
import { OtherUnitWorkspace } from './components/OtherUnitWorkspace';
import { PrerequisitesQuiz } from './components/PrerequisitesQuiz';
import { LectureNotes } from './components/LectureNotes';
import { DEFAULT_LAB_PARAMS, GainBandwidthLab } from './components/GainBandwidthLab';
import { CouplingGuide } from './components/CouplingGuide';
import { AiCircuitTutor } from './components/AiCircuitTutor';
import { ProjectorAnnotationLayer } from './components/ProjectorAnnotationLayer';
import { AboutEcaPage } from './components/pages/AboutEcaPage';
import { AboutAuthorPage } from './components/pages/AboutAuthorPage';
import { ContactFeedbackPage } from './components/pages/ContactFeedbackPage';
import {
  PolicyPageId,
  WebsitePoliciesPage,
} from './components/pages/WebsitePoliciesPage';


export default function App() {
  const [activeSection, setActiveSection] = useState<SidebarSectionId>('syllabus');
  const [activeTab, setActiveTab] = useState<TabId>('lab');
  const [activeUnit1Topic, setActiveUnit1Topic] = useState<string | null>(null);
  const [activeUnit2Topic, setActiveUnit2Topic] = useState<string | null>(null);
  const [activeUnit3Topic, setActiveUnit3Topic] = useState<string | null>(null);
  const [activeUnit4Topic, setActiveUnit4Topic] = useState<string | null>(null);
  const [activeUnit5Topic, setActiveUnit5Topic] = useState<string | null>(null);
  const [activePrereqModule, setActivePrereqModule] =
    useState<PrereqModuleId>('network');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [projectorMode, setProjectorMode] = useState(false);
  const [textScale, setTextScale] = useState<number>(100); // 100 | 115 | 125
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileUnitsOpen, setMobileUnitsOpen] = useState(false);
  const [labParams, setLabParams] = useState<LabParameters>(DEFAULT_LAB_PARAMS);
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState<string | null>(null);

  // Apply root font-size scaling cleanly so all rem-based typography, tables & diagrams stay aligned
  useEffect(() => {
    document.documentElement.style.fontSize = `${(16 * textScale) / 100}px`;
    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, [textScale]);

  // Sync browser fullscreen state safely
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleProjectorMode = () => {
    setProjectorMode((prev) => {
      const next = !prev;
      setTextScale(next ? 115 : 100);
      if (next) {
        setMobileUnitsOpen(false);
      }
      return next;
    });
  };

  const handleStepTextScale = (direction: 'up' | 'down') => {
    const steps = [100, 115, 125];
    setTextScale((curr) => {
      const idx = steps.indexOf(curr);
      if (direction === 'up') {
        return steps[Math.min(steps.length - 1, (idx === -1 ? 0 : idx) + 1)];
      }
      return steps[Math.max(0, (idx === -1 ? 0 : idx) - 1)];
    });
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Fullscreen may be restricted in embedded preview iframes; Projector Mode still works seamlessly.
    }
  };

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
    setActiveUnit2Topic(null);
    setActiveUnit3Topic(null);
    setActiveUnit4Topic(null);
    setActiveUnit5Topic(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSection = (section: SidebarSectionId) => {
    setActiveSection(section);
    if (section === 'unit-1') {
      setActiveUnit1Topic((prev) => prev ?? '1.1');
      setActiveUnit2Topic(null);
      setActiveUnit3Topic(null);
      setActiveUnit4Topic(null);
      setActiveUnit5Topic(null);
    } else if (section === 'unit-2') {
      setActiveUnit2Topic((prev) => prev ?? '2.1');
      setActiveUnit1Topic(null);
      setActiveUnit3Topic(null);
      setActiveUnit4Topic(null);
      setActiveUnit5Topic(null);
    } else if (section === 'unit-3') {
      setActiveUnit3Topic((prev) => prev ?? '3.1');
      setActiveUnit1Topic(null);
      setActiveUnit2Topic(null);
      setActiveUnit4Topic(null);
      setActiveUnit5Topic(null);
    } else if (section === 'unit-4') {
      setActiveUnit4Topic((prev) => prev ?? '4.1');
      setActiveUnit1Topic(null);
      setActiveUnit2Topic(null);
      setActiveUnit3Topic(null);
      setActiveUnit5Topic(null);
    } else if (section === 'unit-5') {
      setActiveUnit5Topic((prev) => prev ?? '5.1');
      setActiveUnit1Topic(null);
      setActiveUnit2Topic(null);
      setActiveUnit3Topic(null);
      setActiveUnit4Topic(null);
    } else {
      setActiveUnit1Topic(null);
      setActiveUnit2Topic(null);
      setActiveUnit3Topic(null);
      setActiveUnit4Topic(null);
      setActiveUnit5Topic(null);
    }
    if (activeTab === 'tutor') {
      setActiveTab('lab');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectUnit1Topic = (topicId: string) => {
    setActiveSection('unit-1');
    setActiveUnit1Topic(topicId);
    setActiveUnit2Topic(null);
    setActiveUnit3Topic(null);
    setActiveUnit4Topic(null);
    setActiveUnit5Topic(null);
    if (activeTab === 'tutor') {
      setActiveTab('lab');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectUnit2Topic = (topicId: string) => {
    setActiveSection('unit-2');
    setActiveUnit2Topic(topicId);
    setActiveUnit1Topic(null);
    setActiveUnit3Topic(null);
    setActiveUnit4Topic(null);
    setActiveUnit5Topic(null);
    if (activeTab === 'tutor') {
      setActiveTab('lab');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectUnit3Topic = (topicId: string) => {
    setActiveSection('unit-3');
    setActiveUnit3Topic(topicId);
    setActiveUnit1Topic(null);
    setActiveUnit2Topic(null);
    setActiveUnit4Topic(null);
    setActiveUnit5Topic(null);
    if (activeTab === 'tutor') {
      setActiveTab('lab');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectUnit4Topic = (topicId: string) => {
    setActiveSection('unit-4');
    setActiveUnit4Topic(topicId);
    setActiveUnit1Topic(null);
    setActiveUnit2Topic(null);
    setActiveUnit3Topic(null);
    setActiveUnit5Topic(null);
    if (activeTab === 'tutor') {
      setActiveTab('lab');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectUnit5Topic = (topicId: string) => {
    setActiveSection('unit-5');
    setActiveUnit5Topic(topicId);
    setActiveUnit1Topic(null);
    setActiveUnit2Topic(null);
    setActiveUnit3Topic(null);
    setActiveUnit4Topic(null);
    if (activeTab === 'tutor') {
      setActiveTab('lab');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPrereqModule = (moduleId: PrereqModuleId) => {
    setActiveSection('prerequisites');
    setActiveUnit1Topic(null);
    setActiveUnit2Topic(null);
    setActiveUnit3Topic(null);
    setActiveUnit4Topic(null);
    setActiveUnit5Topic(null);
    setActivePrereqModule(moduleId);
    if (activeTab === 'tutor') {
      setActiveTab('lab');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenUnitFromSyllabus = (unitId: UnitId) => {
    setActiveSection(unitId);
    if (unitId === 'unit-1') {
      setActiveUnit1Topic('1.1');
      setActiveUnit2Topic(null);
      setActiveUnit3Topic(null);
      setActiveUnit4Topic(null);
      setActiveUnit5Topic(null);
      setActiveTab('lab');
    } else if (unitId === 'unit-2') {
      setActiveUnit2Topic('2.1');
      setActiveUnit1Topic(null);
      setActiveUnit3Topic(null);
      setActiveUnit4Topic(null);
      setActiveUnit5Topic(null);
      setActiveTab('lab');
    } else if (unitId === 'unit-3') {
      setActiveUnit3Topic('3.1');
      setActiveUnit1Topic(null);
      setActiveUnit2Topic(null);
      setActiveUnit4Topic(null);
      setActiveUnit5Topic(null);
      setActiveTab('lab');
    } else if (unitId === 'unit-4') {
      setActiveUnit4Topic('4.1');
      setActiveUnit1Topic(null);
      setActiveUnit2Topic(null);
      setActiveUnit3Topic(null);
      setActiveUnit5Topic(null);
      setActiveTab('lab');
    } else if (unitId === 'unit-5') {
      setActiveUnit5Topic('5.1');
      setActiveUnit1Topic(null);
      setActiveUnit2Topic(null);
      setActiveUnit3Topic(null);
      setActiveUnit4Topic(null);
      setActiveTab('lab');
    } else {
      setActiveUnit1Topic(null);
      setActiveUnit2Topic(null);
      setActiveUnit3Topic(null);
      setActiveUnit4Topic(null);
      setActiveUnit5Topic(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskTutorPrompt = (prompt: string) => {
    setPendingTutorPrompt(prompt);
    setActiveUnit1Topic(null);
    setActiveUnit2Topic(null);
    setActiveUnit3Topic(null);
    setActiveUnit4Topic(null);
    setActiveUnit5Topic(null);
    setActiveTab('tutor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskTutorWithLab = () => {
    handleAskTutorPrompt(
      `Look at my current Gain & Bandwidth Lab circuit (RC1 = ${labParams.rc1} kΩ, Ri2 = ${labParams.ri2} kΩ, gm1 = ${labParams.gm1} mA/V, n = ${labParams.stages} stages). Can you walk me step-by-step through why my loaded Stage 1 gain dropped by ${labMetrics.loadingLossDb.toFixed(1)} dB and how bandwidth shrinkage affects fH(${labParams.stages})?`
    );
  };

  const isPolicySection = (s: SidebarSectionId): s is PolicyPageId =>
    s === 'privacy-policy' ||
    s === 'terms-of-use' ||
    s === 'educational-disclaimer' ||
    s === 'copyright-info';

  const showTutorView = activeTab === 'tutor';
  const showSyllabusView = activeSection === 'syllabus' && !showTutorView;
  const showPrerequisitesView =
    activeSection === 'prerequisites' && !showTutorView;
  const showAboutEcaView = activeSection === 'about-eca' && !showTutorView;
  const showAboutAuthorView = activeSection === 'about-author' && !showTutorView;
  const showContactView = activeSection === 'contact-feedback' && !showTutorView;
  const showPolicyView = isPolicySection(activeSection) && !showTutorView;
  const showUnit1TopicStudio =
    activeSection === 'unit-1' && Boolean(activeUnit1Topic) && !showTutorView;
  const showUnit2TopicStudio =
    activeSection === 'unit-2' && Boolean(activeUnit2Topic) && !showTutorView;
  const showUnit3TopicStudio =
    activeSection === 'unit-3' && Boolean(activeUnit3Topic) && !showTutorView;
  const showUnit4TopicStudio =
    activeSection === 'unit-4' && Boolean(activeUnit4Topic) && !showTutorView;
  const showUnit5TopicStudio =
    activeSection === 'unit-5' && Boolean(activeUnit5Topic) && !showTutorView;
  const showUnit1LegacyTabs =
    activeSection === 'unit-1' && !activeUnit1Topic && !showTutorView;


  return (
    <div
      className={`min-h-screen flex flex-col text-slate-900 ${
        projectorMode ? 'projector-canvas' : 'bg-blueprint-grid'
      }`}
    >
      {/* University Navy Academic Header */}
      <header className="sticky top-0 z-40 bg-[#102a4c] text-white border-b border-[#0b1e38]">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Units Drawer Trigger (in Projector Mode or Mobile) + Single-line Course Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileUnitsOpen(true)}
              aria-label="Open course units panel"
              className={`${
                projectorMode ? 'inline-flex' : 'inline-flex lg:hidden'
              } items-center gap-1.5 px-2.5 h-9 rounded text-xs font-semibold text-slate-100 bg-[#1a3a66] hover:bg-[#234a80] border border-[#2d548a] transition-colors whitespace-nowrap shrink-0`}
            >
              <PanelLeft className="w-4 h-4" />
              <span>Units</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectSection('syllabus')}
              className="text-sm sm:text-base lg:text-lg font-bold tracking-tight text-white whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300"
            >
              Electronic Circuit Analysis
            </button>
          </div>

          {/* Zone 2: Classroom Projector Controls + Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Text Zoom Controls (shown when Projector Mode is active) */}
            {projectorMode && (
              <div
                className="hidden sm:inline-flex items-center rounded bg-[#1a3a66] border border-[#2d548a] p-0.5"
                aria-label="Projection text scale"
              >
                <button
                  type="button"
                  onClick={() => handleStepTextScale('down')}
                  disabled={textScale <= 100}
                  title="Decrease text size"
                  aria-label="Decrease text size"
                  className="p-1.5 rounded-sm text-slate-200 hover:bg-[#234a80] disabled:opacity-35 transition-colors"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="px-1.5 text-[11px] font-mono font-semibold text-blue-200 tabular-nums">
                  {textScale}%
                </span>
                <button
                  type="button"
                  onClick={() => handleStepTextScale('up')}
                  disabled={textScale >= 125}
                  title="Increase text size"
                  aria-label="Increase text size"
                  className="p-1.5 rounded-sm text-slate-200 hover:bg-[#234a80] disabled:opacity-35 transition-colors"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Classroom Projector Mode Toggle */}
            <button
              type="button"
              onClick={handleToggleProjectorMode}
              aria-pressed={projectorMode}
              title={
                projectorMode
                  ? 'Exit Projector Mode'
                  : 'Switch to Projector Mode (Full-Width, Larger Text)'
              }
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 ${
                projectorMode
                  ? 'bg-[#254d80] border-[#3d6ba6] text-white hover:bg-[#1e3a5f]'
                  : 'bg-[#1a3a66] border-[#2d548a] text-slate-100 hover:bg-[#234a80]'
              }`}
            >
              <MonitorPlay className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {projectorMode ? 'Exit Projector' : 'Projector Mode'}
              </span>
            </button>

            {/* Browser Fullscreen Button */}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded bg-[#1a3a66] border border-[#2d548a] text-slate-200 hover:bg-[#234a80] transition-colors shrink-0"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>

            {!projectorMode && (
              <button
                type="button"
                onClick={() =>
                  showTutorView
                    ? handleSelectUnit1Topic('1.1')
                    : handleNavigateTab('tutor')
                }
                className="inline-flex items-center px-3.5 py-2 text-xs font-semibold text-[#102a4c] bg-white border border-slate-200 rounded hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                {showTutorView ? 'Topic 1.1' : 'ECA Help'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Split Shell: Full-Bleed Widescreen Alignment for Monitors & Projectors */}
      <div className="flex-1 flex min-w-0 w-full">
        <UnitSidebar
          activeSection={activeSection}
          activeUnit1Topic={activeUnit1Topic}
          activeUnit2Topic={activeUnit2Topic}
          activeUnit3Topic={activeUnit3Topic}
          activeUnit4Topic={activeUnit4Topic}
          activeUnit5Topic={activeUnit5Topic}
          activePrereqModule={activePrereqModule}
          onSelectSection={handleSelectSection}
          onSelectUnit1Topic={handleSelectUnit1Topic}
          onSelectUnit2Topic={handleSelectUnit2Topic}
          onSelectUnit3Topic={handleSelectUnit3Topic}
          onSelectUnit4Topic={handleSelectUnit4Topic}
          onSelectUnit5Topic={handleSelectUnit5Topic}
          onSelectPrereqModule={handleSelectPrereqModule}
          collapsed={sidebarCollapsed}
          onToggleCollapsed={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileUnitsOpen}
          onCloseMobile={() => setMobileUnitsOpen(false)}
          projectorMode={projectorMode}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          {/* Active Workspace Canvas — Centered Full-Width Stage */}
          <main
            className={`flex-1 w-full mx-auto transition-[max-width,padding] duration-200 ${
              projectorMode
                ? 'max-w-[1560px] px-6 sm:px-10 lg:px-12 py-6 sm:py-8'
                : 'max-w-[1440px] px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8'
            }`}
          >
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
                activeModule={activePrereqModule}
                onSelectModule={setActivePrereqModule}
                onOpenUnit1={() => handleSelectUnit1Topic('1.1')}
              />
            ) : showAboutEcaView ? (
              <AboutEcaPage
                onNavigateSection={handleSelectSection}
                onOpenUnit1Topic={handleSelectUnit1Topic}
                onOpenInfoPage={handleSelectSection}
              />
            ) : showAboutAuthorView ? (
              <AboutAuthorPage onOpenInfoPage={handleSelectSection} />
            ) : showContactView ? (
              <ContactFeedbackPage />
            ) : showPolicyView && isPolicySection(activeSection) ? (
              <WebsitePoliciesPage
                activePolicy={activeSection}
                onSelectPolicy={(policy) => handleSelectSection(policy)}
                onOpenContact={handleSelectSection}
              />
            ) : showUnit1TopicStudio && activeUnit1Topic ? (
              <Unit1TopicStudio
                activeTopicId={activeUnit1Topic}
                onSelectTopic={handleSelectUnit1Topic}
                onAskTutor={handleAskTutorPrompt}
              />
            ) : showUnit2TopicStudio && activeUnit2Topic ? (
              <Unit2TopicStudio
                activeTopicId={activeUnit2Topic}
                onSelectTopic={handleSelectUnit2Topic}
                onAskTutor={handleAskTutorPrompt}
                onOpenUnit1={() => handleSelectUnit1Topic('1.1')}
              />
            ) : showUnit3TopicStudio && activeUnit3Topic ? (
              <Unit3TopicStudio
                activeTopicId={activeUnit3Topic}
                onSelectTopic={handleSelectUnit3Topic}
                onAskTutor={handleAskTutorPrompt}
                onOpenUnit1={() => handleSelectUnit1Topic('1.1')}
              />
            ) : showUnit4TopicStudio && activeUnit4Topic ? (
              <Unit4TopicStudio
                activeTopicId={activeUnit4Topic}
                onSelectTopic={handleSelectUnit4Topic}
                onAskTutor={handleAskTutorPrompt}
                onOpenUnit1={() => handleSelectUnit1Topic('1.1')}
              />
            ) : showUnit5TopicStudio && activeUnit5Topic ? (
              <Unit5TopicStudio
                activeTopicId={activeUnit5Topic}
                onSelectTopic={handleSelectUnit5Topic}
                onAskTutor={handleAskTutorPrompt}
                onOpenUnit1={() => handleSelectUnit1Topic('1.1')}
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
        </div>
      </div>

      {/* Full-Width Academic Footer (below sidebar and main content; hidden in Projector Mode) */}
      {!projectorMode && (
        <footer className="relative z-10 w-full bg-white border-t border-slate-200">
          <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 lg:gap-10">
              {/* Section 1: Academic Information */}
              <nav aria-label="Academic information links" className="space-y-2.5">
                <h2 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                  Academic Information
                </h2>
                <ul className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-y-2 sm:gap-x-6 text-xs text-slate-600">
                  {(
                    [
                      { id: 'about-eca' as InfoPageId, label: 'About ECA' },
                      { id: 'about-author' as InfoPageId, label: 'About the Author' },
                      { id: 'contact-feedback' as InfoPageId, label: 'Contact & Feedback' },
                    ]
                  ).map((item) => {
                    const isActive = activeSection === item.id && !showTutorView;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectSection(item.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`py-0.5 text-left hover:text-[#102a4c] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102a4c] ${
                            isActive
                              ? 'font-semibold text-[#102a4c]'
                              : 'font-medium text-slate-600'
                          }`}
                        >
                          {item.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Section 2: Website Policies */}
              <nav
                aria-label="Website policy links"
                className="space-y-2.5 pt-5 border-t border-slate-100 lg:pt-0 lg:border-t-0"
              >
                <h2 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                  Website Policies
                </h2>
                <ul className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-y-2 sm:gap-x-6 text-xs text-slate-600">
                  {(
                    [
                      { id: 'privacy-policy' as InfoPageId, label: 'Privacy Policy' },
                      { id: 'terms-of-use' as InfoPageId, label: 'Terms of Use' },
                      {
                        id: 'educational-disclaimer' as InfoPageId,
                        label: 'Educational Disclaimer',
                      },
                      {
                        id: 'copyright-info' as InfoPageId,
                        label: 'Copyright Information',
                      },
                    ]
                  ).map((pol) => {
                    const isActive = activeSection === pol.id && !showTutorView;
                    return (
                      <li key={pol.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectSection(pol.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`py-0.5 text-left hover:text-[#102a4c] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102a4c] ${
                            isActive
                              ? 'font-semibold text-[#102a4c]'
                              : 'font-medium text-slate-600'
                          }`}
                        >
                          {pol.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </div>
        </footer>
      )}

      {/* Classroom Projector Pointer & Freehand Pen Overlay */}
      <ProjectorAnnotationLayer
        active={projectorMode}
        resetKey={`${activeSection}-${activeUnit1Topic ?? ''}-${activeUnit2Topic ?? ''}-${activeUnit3Topic ?? ''}-${activeUnit4Topic ?? ''}-${activeUnit5Topic ?? ''}-${activeTab}`}
      />
    </div>
  );
}
