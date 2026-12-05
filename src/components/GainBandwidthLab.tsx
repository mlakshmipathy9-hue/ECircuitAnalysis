import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  LogarithmicScale,
  Tooltip,
  Legend,
  Filler,
  Plugin,
} from 'chart.js';
import { RotateCcw, MessageSquare } from 'lucide-react';
import { LabMetrics, LabParameters } from '../types/eca';
import { MathFormula } from './MathFormula';
import { LiveTwoStageSchematic } from './CircuitSchematics';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  LogarithmicScale,
  Tooltip,
  Legend,
  Filler
);

export const DEFAULT_LAB_PARAMS: LabParameters = {
  gm1: 80,
  rc1: 4.7,
  fL1: 50,
  fH1: 200,
  ri2: 2.2,
  av2: 40,
  stages: 2,
};

interface LabPreset {
  id: string;
  label: string;
  params: LabParameters;
}

const LAB_PRESETS: LabPreset[] = [
  {
    id: 'audio',
    label: 'Standard 2-Stage Audio',
    params: { ...DEFAULT_LAB_PARAMS },
  },
  {
    id: 'heavy-load',
    label: 'Severe Inter-Stage Loading',
    params: {
      gm1: 100,
      rc1: 10,
      fL1: 40,
      fH1: 250,
      ri2: 1.0,
      av2: 50,
      stages: 2,
    },
  },
  {
    id: 'cascade-4',
    label: '4-Stage Bandwidth Shrinkage',
    params: {
      gm1: 60,
      rc1: 3.3,
      fL1: 30,
      fH1: 300,
      ri2: 4.7,
      av2: 35,
      stages: 4,
    },
  },
];

interface GainBandwidthLabProps {
  params: LabParameters;
  metrics: LabMetrics;
  onChangeParams: (next: LabParameters) => void;
  onAskTutorWithLab: () => void;
}

function formatFrequencyHz(hz: number): string {
  if (hz >= 1_000_000) return `${(hz / 1_000_000).toFixed(2)} MHz`;
  if (hz >= 1_000) return `${(hz / 1_000).toFixed(1)} kHz`;
  return `${hz.toFixed(1)} Hz`;
}

interface SliderControlProps {
  id: string;
  label: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  accent?: 'indigo' | 'emerald';
  onChange: (val: number) => void;
}

const SliderControl: React.FC<SliderControlProps> = ({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  accent = 'indigo',
  onChange,
}) => {
  const handleNumeric = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parsed = parseFloat(e.target.value);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(max, Math.max(min, parsed));
      onChange(clamped);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-slate-700">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            aria-label={`Numeric value for ${id}`}
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={handleNumeric}
            className="w-20 px-2 py-1 text-right text-xs font-mono tabular-nums font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 focus:bg-white"
          />
          <span className="text-xs font-mono text-slate-500 w-10">{unit}</span>
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`w-full eca-slider ${accent === 'emerald' ? 'eca-slider-emerald' : ''}`}
      />
      <div className="flex justify-between text-[11px] font-mono text-slate-400">
        <span>
          {min} {unit}
        </span>
        <span>
          {max} {unit}
        </span>
      </div>
    </div>
  );
};

export const GainBandwidthLab: React.FC<GainBandwidthLabProps> = ({
  params,
  metrics,
  onChangeParams,
  onAskTutorWithLab,
}) => {
  const [plotMode, setPlotMode] = useState<'absolute' | 'normalized'>('absolute');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  const bodeSeries = useMemo(() => {
    const numPoints = 140;
    const minExp = 0; // 1 Hz
    const maxExp = 7; // 10 MHz
    const fL1Hz = params.fL1;
    const fH1Hz = params.fH1 * 1000;
    const midbandSingleDb = metrics.singleStageDb;

    const singlePoints: { x: number; y: number }[] = [];
    const cascadedPoints: { x: number; y: number }[] = [];
    const minus3DbLine: { x: number; y: number }[] = [];

    for (let i = 0; i <= numPoints; i++) {
      const exp = minExp + (i / numPoints) * (maxExp - minExp);
      const freq = Math.pow(10, exp);

      const magSingle =
        1 /
        (Math.sqrt(1 + Math.pow(fL1Hz / freq, 2)) *
          Math.sqrt(1 + Math.pow(freq / fH1Hz, 2)));
      const relSingleDb = 20 * Math.log10(Math.max(magSingle, 1e-12));
      const relCascadedDb = params.stages * relSingleDb;

      if (plotMode === 'normalized') {
        singlePoints.push({ x: freq, y: relSingleDb });
        cascadedPoints.push({ x: freq, y: relCascadedDb });
        minus3DbLine.push({ x: freq, y: -3 });
      } else {
        singlePoints.push({ x: freq, y: midbandSingleDb + relSingleDb });
        cascadedPoints.push({
          x: freq,
          y: params.stages * midbandSingleDb + relCascadedDb,
        });
      }
    }

    return { singlePoints, cascadedPoints, minus3DbLine };
  }, [params.fL1, params.fH1, params.stages, metrics.singleStageDb, plotMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const cutoffMarkersPlugin: Plugin<'line'> = {
      id: 'cutoffMarkers',
      afterDatasetsDraw(chart) {
        const {
          ctx,
          chartArea: { top, bottom },
          scales: { x },
        } = chart;
        if (!x) return;

        const drawMarker = (
          freqHz: number,
          label: string,
          color: string,
          yOffset: number
        ) => {
          const xPos = x.getPixelForValue(freqHz);
          if (xPos < x.left || xPos > x.right) return;
          ctx.save();
          ctx.beginPath();
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = color;
          ctx.moveTo(xPos, top);
          ctx.lineTo(xPos, bottom);
          ctx.stroke();

          ctx.setLineDash([]);
          ctx.fillStyle = color;
          ctx.font = '600 10.5px "IBM Plex Mono", monospace';
          ctx.textAlign = xPos > x.right - 64 ? 'right' : 'left';
          const textX = xPos > x.right - 64 ? xPos - 5 : xPos + 5;
          ctx.fillText(label, textX, top + yOffset);
          ctx.restore();
        };

        drawMarker(params.fL1, `fL1`, 'rgba(79, 70, 229, 0.7)', 14);
        drawMarker(params.fH1 * 1000, `fH1`, 'rgba(79, 70, 229, 0.7)', 14);

        if (params.stages > 1) {
          drawMarker(metrics.fLn, `fL(${params.stages})`, 'rgba(5, 150, 105, 0.9)', 28);
          drawMarker(
            metrics.fHn * 1000,
            `fH(${params.stages})`,
            'rgba(5, 150, 105, 0.9)',
            28
          );
        }
      },
    };

    const yMin =
      plotMode === 'normalized'
        ? -40
        : Math.max(-20, Math.floor((metrics.singleStageDb - 45) / 10) * 10);
    const yMax =
      plotMode === 'normalized'
        ? 6
        : Math.ceil((Math.max(metrics.cascadedNDb, metrics.singleStageDb) + 18) / 10) *
          10;

    const datasets = [
      {
        label: `Single Stage (1× Loaded: ${metrics.singleStageDb.toFixed(1)} dB)`,
        data: bodeSeries.singlePoints,
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.08)',
        borderWidth: 2.2,
        pointRadius: 0,
        pointHoverRadius: 4,
        tension: 0.15,
        fill: false,
      },
      {
        label: `Cascaded ${params.stages}-Stage (${params.stages}× Identical: ${metrics.cascadedNDb.toFixed(1)} dB)`,
        data: bodeSeries.cascadedPoints,
        borderColor: '#059669',
        backgroundColor: 'rgba(5, 150, 105, 0.1)',
        borderWidth: 2.6,
        pointRadius: 0,
        pointHoverRadius: 4,
        tension: 0.15,
        fill: plotMode === 'normalized',
      },
    ];

    if (plotMode === 'normalized') {
      datasets.push({
        label: '-3 dB Cutoff Threshold',
        data: bodeSeries.minus3DbLine,
        borderColor: '#dc2626',
        backgroundColor: 'transparent',
        borderWidth: 1.4,
        pointRadius: 0,
        pointHoverRadius: 0,
        tension: 0,
        fill: false,
      });
    }

    chartRef.current = new Chart(canvas, {
      type: 'line',
      data: {
        datasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 180,
        },
        interaction: {
          mode: 'nearest',
          axis: 'x',
          intersect: false,
        },
        scales: {
          x: {
            type: 'logarithmic',
            min: 1,
            max: 10_000_000,
            title: {
              display: true,
              text: 'Frequency (Log Scale: Hz — MHz)',
              color: '#334155',
              font: {
                family: '"Plus Jakarta Sans", sans-serif',
                size: 12,
                weight: 600,
              },
            },
            grid: {
              color: 'rgba(148, 163, 184, 0.2)',
            },
            ticks: {
              color: '#475569',
              font: {
                family: '"IBM Plex Mono", monospace',
                size: 11,
              },
              callback(value) {
                const num = Number(value);
                const log10 = Math.log10(num);
                if (Math.abs(log10 - Math.round(log10)) > 1e-6) return '';
                if (num >= 1_000_000) return `${num / 1_000_000}M`;
                if (num >= 1_000) return `${num / 1_000}k`;
                return `${num}Hz`;
              },
            },
          },
          y: {
            min: yMin,
            max: yMax,
            title: {
              display: true,
              text:
                plotMode === 'normalized'
                  ? 'Relative Gain (dB, normalized to 0 dB)'
                  : 'Voltage Gain Magnitude (dB)',
              color: '#334155',
              font: {
                family: '"Plus Jakarta Sans", sans-serif',
                size: 12,
                weight: 600,
              },
            },
            grid: {
              color: 'rgba(148, 163, 184, 0.2)',
            },
            ticks: {
              color: '#475569',
              font: {
                family: '"IBM Plex Mono", monospace',
                size: 11,
              },
              callback(value) {
                return `${value} dB`;
              },
            },
          },
        },
        plugins: {
          legend: {
            position: 'top',
            align: 'start',
            labels: {
              usePointStyle: true,
              pointStyle: 'line',
              boxWidth: 24,
              color: '#1e293b',
              font: {
                family: '"DM Sans", sans-serif',
                size: 12,
                weight: 500,
              },
            },
          },
          tooltip: {
            backgroundColor: '#0f172a',
            titleColor: '#f8fafc',
            bodyColor: '#e2e8f0',
            padding: 10,
            cornerRadius: 8,
            titleFont: {
              family: '"IBM Plex Mono", monospace',
              size: 12,
            },
            bodyFont: {
              family: '"IBM Plex Mono", monospace',
              size: 11.5,
            },
            callbacks: {
              title(items) {
                const rawX = items[0]?.parsed?.x;
                if (typeof rawX !== 'number') return '';
                return `f = ${formatFrequencyHz(rawX)}`;
              },
              label(ctx) {
                const val = ctx.parsed.y;
                if (typeof val !== 'number') return '';
                return ` ${ctx.dataset.label?.split(' (')[0]}: ${val.toFixed(2)} dB`;
              },
            },
          },
        },
      },
      plugins: [cutoffMarkersPlugin],
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [bodeSeries, params.fL1, params.fH1, params.stages, metrics, plotMode]);

  const updateField = <K extends keyof LabParameters>(
    field: K,
    val: LabParameters[K]
  ) => {
    onChangeParams({ ...params, [field]: val });
  };

  return (
    <div className="space-y-6">
      {/* Header + Presets */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-indigo-600 mb-1">
            Real-Time Component &amp; Frequency Response Bench
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Interactive Gain &amp; Bandwidth Shrinkage Lab
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            Tune Stage 1 and Stage 2 parameters to measure inter-stage loading (<MathFormula formula="R'L1 = RC1 ∥ Ri2" />) and observe cascaded <MathFormula formula="n" />-stage bandwidth shrinkage on a live Bode magnitude plot.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {LAB_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChangeParams({ ...preset.params })}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:border-indigo-300 hover:text-indigo-700 transition-colors whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onChangeParams({ ...DEFAULT_LAB_PARAMS })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Live Computed Telemetry Strip (Full-Width 4-Column Row) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500 flex items-center justify-between">
            <span>Effective Load <MathFormula formula="R'L1" /></span>
            <span className="font-mono text-indigo-600">
              {metrics.loadingFactor.toFixed(0)}% of <MathFormula formula="RC1" className="text-indigo-600" />
            </span>
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {metrics.rL1Eff.toFixed(2)} <span className="text-sm font-medium text-slate-500">kΩ</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            <MathFormula formula={`RC1 ∥ Ri2 = ${params.rc1} ∥ ${params.ri2} kΩ`} />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500 flex items-center justify-between">
            <span>Stage 1 Loaded Gain</span>
            <span
              className={`font-mono font-semibold ${
                metrics.loadingLossDb > 6 ? 'text-rose-600' : 'text-amber-600'
              }`}
            >
              −{metrics.loadingLossDb.toFixed(1)} dB load loss
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="text-2xl font-bold font-mono tabular-nums text-indigo-700">
              {metrics.av1Loaded.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-400">
              vs {metrics.av1Unloaded.toFixed(1)} unloaded
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Loaded <MathFormula formula="|Av1| = gm1 · R'L1" /> (V/V)
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500 flex items-center justify-between">
            <span>Overall 2-Stage Gain</span>
            <span className="font-mono font-semibold text-emerald-700">
              {metrics.avTotalDb.toFixed(1)} dB
            </span>
          </div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-emerald-700">
            {metrics.avTotalLinear >= 10000
              ? metrics.avTotalLinear.toExponential(2)
              : metrics.avTotalLinear.toFixed(0)}{' '}
            <span className="text-sm font-medium text-slate-500">V/V</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            <MathFormula formula="|Av| = |Av1(loaded) · Av2|" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500 flex items-center justify-between">
            <span>Cascaded {params.stages}-Stage Cutoffs</span>
            <span className="font-mono font-semibold text-emerald-700">
              {metrics.bwRetainedPct.toFixed(0)}% BW
            </span>
          </div>
          <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 leading-snug">
            {metrics.fLn.toFixed(1)} Hz — {metrics.fHn.toFixed(1)} kHz
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Shrink factor <MathFormula formula={`√(2^(1/${params.stages}) − 1) = ${metrics.shrinkFactor.toFixed(3)}`} />
          </div>
        </div>
      </div>

      {/* Main Two-Zone Laboratory Split (Left/Main: Bode Plot + Schematic | Right: Parameter Controls) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Visualization Stage (7 cols on xl) */}
        <div className="xl:col-span-8 space-y-6">
          {/* Bode Magnitude Plot Card */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Live Bode Magnitude Response — Single Stage vs. Cascaded {params.stages}-Stage
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Hover across the frequency spectrum to inspect gain multiplication and −3 dB cutoff shift.
                </p>
              </div>

              {/* Plot Mode Segmented Control */}
              <div
                className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start shrink-0"
                role="group"
                aria-label="Bode plot view mode"
              >
                <button
                  type="button"
                  onClick={() => setPlotMode('absolute')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    plotMode === 'absolute'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Absolute Gain (dB)
                </button>
                <button
                  type="button"
                  onClick={() => setPlotMode('normalized')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    plotMode === 'normalized'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Normalized 0 dB
                </button>
              </div>
            </div>

            <div className="relative h-[340px] sm:h-[380px] w-full">
              <canvas ref={canvasRef} />
            </div>

            {/* Concise Live Observation Strip */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums">
                <span>
                  Single BW: <strong className="text-indigo-700">{metrics.bwSingleKhz.toFixed(1)} kHz</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {params.stages}-Stage BW:{' '}
                  <strong className="text-emerald-700">{metrics.bwCascadedKhz.toFixed(1)} kHz</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {params.stages}-Stage Midband:{' '}
                  <strong className="text-slate-900">{metrics.cascadedNDb.toFixed(1)} dB</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={onAskTutorWithLab}
                className="inline-flex items-center gap-1.5 font-medium text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Ask AI Tutor about this circuit
              </button>
            </div>
          </section>

          {/* Live Dynamic Small-Signal Schematic Card */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-bold text-slate-900">
                Live 2-Stage Small-Signal Loading Model
              </h3>
              <span className="text-xs font-mono text-slate-500">
                Midband AC Equivalent · Updates in Real Time
              </span>
            </div>
            <LiveTwoStageSchematic params={params} metrics={metrics} />
          </section>
        </div>

        {/* Control & Parameter Deck (4 cols on xl) */}
        <aside className="xl:col-span-4 space-y-5">
          {/* Stage 1 Controls */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Stage 1 Parameters
              </h3>
              <span className="text-xs font-mono text-indigo-600">Input CE Stage</span>
            </div>

            <SliderControl
              id="gm1"
              label={
                <span>
                  Transconductance <MathFormula formula="gm1" />
                </span>
              }
              value={params.gm1}
              min={10}
              max={200}
              step={1}
              unit="mA/V"
              onChange={(val) => updateField('gm1', val)}
            />

            <SliderControl
              id="rc1"
              label={
                <span>
                  Collector Resistance <MathFormula formula="RC1" />
                </span>
              }
              value={params.rc1}
              min={0.5}
              max={20}
              step={0.1}
              unit="kΩ"
              onChange={(val) => updateField('rc1', val)}
            />

            <SliderControl
              id="fL1"
              label={
                <span>
                  Single-Stage Lower Cutoff <MathFormula formula="fL1" />
                </span>
              }
              value={params.fL1}
              min={5}
              max={500}
              step={5}
              unit="Hz"
              onChange={(val) => updateField('fL1', val)}
            />

            <SliderControl
              id="fH1"
              label={
                <span>
                  Single-Stage Upper Cutoff <MathFormula formula="fH1" />
                </span>
              }
              value={params.fH1}
              min={10}
              max={1000}
              step={10}
              unit="kHz"
              onChange={(val) => updateField('fH1', val)}
            />
          </section>

          {/* Stage 2 Controls */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Stage 2 Parameters
              </h3>
              <span className="text-xs font-mono text-emerald-700">Loading Stage</span>
            </div>

            <SliderControl
              id="ri2"
              label={
                <span>
                  Stage 2 Input Resistance <MathFormula formula="Ri2" />
                </span>
              }
              value={params.ri2}
              min={0.5}
              max={50}
              step={0.1}
              unit="kΩ"
              accent="emerald"
              onChange={(val) => updateField('ri2', val)}
            />

            <SliderControl
              id="av2"
              label={
                <span>
                  Stage 2 Unloaded Gain <MathFormula formula="|Av2|" />
                </span>
              }
              value={params.av2}
              min={1}
              max={200}
              step={1}
              unit="V/V"
              accent="emerald"
              onChange={(val) => updateField('av2', val)}
            />
          </section>

          {/* Bandwidth Shrinkage Stage Count Control */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Bandwidth Shrinkage Cascade
              </h3>
              <span className="text-xs font-mono font-semibold text-emerald-700">
                n = {params.stages} {params.stages === 1 ? 'stage' : 'stages'}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-700 font-medium">
                <label htmlFor="stages-slider">
                  Identical Cascaded Stages (<MathFormula formula="n" />)
                </label>
                <span className="font-mono font-semibold text-slate-900">
                  {params.stages} / 5
                </span>
              </div>
              <input
                id="stages-slider"
                type="range"
                min={1}
                max={5}
                step={1}
                value={params.stages}
                onChange={(e) => updateField('stages', parseInt(e.target.value, 10))}
                className="w-full eca-slider eca-slider-emerald"
              />
              <div className="grid grid-cols-5 text-center text-[11px] font-mono text-slate-500">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => updateField('stages', n)}
                    className={`py-0.5 rounded transition-colors ${
                      params.stages === n
                        ? 'font-bold text-emerald-700 bg-emerald-50'
                        : 'hover:text-slate-900'
                    }`}
                  >
                    n={n}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-700 space-y-1.5">
              <div className="flex justify-between font-mono tabular-nums">
                <span>
                  <MathFormula formula={`fL(${params.stages})`} />
                </span>
                <span className="font-semibold text-slate-900">
                  {metrics.fLn.toFixed(1)} Hz{' '}
                  <span className="text-slate-400">
                    ({(metrics.fLn / params.fL1).toFixed(2)}× <MathFormula formula="fL1" className="text-slate-500" />)
                  </span>
                </span>
              </div>
              <div className="flex justify-between font-mono tabular-nums">
                <span>
                  <MathFormula formula={`fH(${params.stages})`} />
                </span>
                <span className="font-semibold text-slate-900">
                  {metrics.fHn.toFixed(1)} kHz{' '}
                  <span className="text-slate-400">
                    ({((metrics.fHn / params.fH1) * 100).toFixed(0)}% of <MathFormula formula="fH1" className="text-slate-500" />)
                  </span>
                </span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
