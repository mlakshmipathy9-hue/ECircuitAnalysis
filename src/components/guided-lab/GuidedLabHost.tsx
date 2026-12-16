import React from 'react';
import { getGuidedLabConfig } from '../../config/guidedLabsConfig';
import { GuidedLabParamsMap, GuidedLabReadingsMap } from '../../types/guidedLab';
import { GuidedLabPanel } from './GuidedLabPanel';

interface GuidedLabHostProps {
  /** Topic or subtopic identifier checked against GUIDED_LAB_ACTIVATION */
  topicId: string;
  /** Existing simulation JSX — rendered completely untouched when Guided Lab is disabled */
  children: React.ReactNode;
  /** Live calculated values from the existing simulator */
  liveReadings: GuidedLabReadingsMap;
  /** Live parameter values from the existing simulator */
  liveParams: GuidedLabParamsMap;
  /** Optional circuit schematic node included in the printable Experiment Record */
  circuitDiagramNode?: React.ReactNode;
  /** Optional callback to reset the existing simulation back to initial conditions */
  onResetToInitial?: () => void;
}

/**
 * Selective Guided Learning Laboratory Host (Part C1 & C2)
 *
 * - When `topicId` is NOT explicitly enabled in `GUIDED_LAB_ACTIVATION`:
 *     Returns `children` directly with zero extra DOM or visual changes.
 * - When `topicId` IS explicitly enabled by the website owner:
 *     Arranges the existing simulation (left/main) alongside the 12-stage
 *     Guided Learning Laboratory panel (right), stacking vertically on mobile.
 */
export const GuidedLabHost: React.FC<GuidedLabHostProps> = ({
  topicId,
  children,
  liveReadings,
  liveParams,
  circuitDiagramNode,
  onResetToInitial,
}) => {
  const config = getGuidedLabConfig(topicId);

  if (!config) {
    return <>{children}</>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left / Main Area: Existing Circuit Simulation, Controls, Graphs & Live Readings */}
      <div className="lg:col-span-7 min-w-0">{children}</div>

      {/* Right / Guided Learning Area (Stacks vertically on mobile/tablet) */}
      <div className="lg:col-span-5 min-w-0 lg:sticky lg:top-20">
        <GuidedLabPanel
          config={config}
          liveReadings={liveReadings}
          liveParams={liveParams}
          circuitDiagramNode={circuitDiagramNode}
          onResetToInitial={onResetToInitial}
        />
      </div>
    </div>
  );
};
