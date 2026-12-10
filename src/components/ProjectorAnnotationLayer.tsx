import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  MousePointer2,
  Pencil,
  Eraser,
  Undo2,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';

export type AnnotationTool = 'cursor' | 'laser' | 'pen' | 'highlighter' | 'eraser';

interface StrokePoint {
  x: number; // document/page X (clientX + scrollX)
  y: number; // document/page Y (clientY + scrollY)
}

interface DrawnStroke {
  id: string;
  tool: 'pen' | 'highlighter';
  color: string;
  width: number;
  points: StrokePoint[];
}

interface LaserPoint {
  x: number; // viewport X
  y: number; // viewport Y
  t: number; // timestamp ms
}

interface ProjectorAnnotationLayerProps {
  active: boolean;
  resetKey: string;
}

const PEN_COLORS = [
  { id: 'red', label: 'Red', value: '#ef4444', swatchClass: 'bg-red-500' },
  { id: 'blue', label: 'Blue', value: '#2563eb', swatchClass: 'bg-blue-600' },
  { id: 'green', label: 'Green', value: '#10b981', swatchClass: 'bg-emerald-500' },
  { id: 'purple', label: 'Purple', value: '#9333ea', swatchClass: 'bg-purple-600' },
  { id: 'orange', label: 'Orange', value: '#f97316', swatchClass: 'bg-orange-500' },
  { id: 'teal', label: 'Teal', value: '#06b6d4', swatchClass: 'bg-cyan-500' },
  { id: 'ink', label: 'Black', value: '#0f172a', swatchClass: 'bg-slate-950 border border-slate-500' },
] as const;

const HIGHLIGHTER_COLORS = [
  { id: 'yellow', label: 'Yellow', value: '#fde047', swatchClass: 'bg-yellow-300' },
  { id: 'cyan', label: 'Cyan', value: '#38bdf8', swatchClass: 'bg-sky-400' },
  { id: 'rose', label: 'Pink', value: '#fb7185', swatchClass: 'bg-rose-400' },
  { id: 'lime', label: 'Green', value: '#4ade80', swatchClass: 'bg-green-400' },
] as const;

const PEN_WIDTHS = [
  { id: 'sm', label: 'Thin', value: 3 },
  { id: 'md', label: 'Medium', value: 5 },
  { id: 'lg', label: 'Bold', value: 8 },
] as const;

const HIGHLIGHTER_WIDTHS = [
  { id: 'sm', label: 'Narrow', value: 16 },
  { id: 'md', label: 'Medium', value: 24 },
  { id: 'lg', label: 'Wide', value: 34 },
] as const;

const LASER_TRAIL_MS = 480;

/** Distance from point (px, py) to line segment (x1, y1)-(x2, y2) */
function distToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function strokeHitTest(stroke: DrawnStroke, pageX: number, pageY: number, radius: number): boolean {
  const pts = stroke.points;
  const threshold = radius + stroke.width * 0.5;
  if (pts.length === 1) {
    return Math.hypot(pageX - pts[0].x, pageY - pts[0].y) <= threshold;
  }
  for (let i = 1; i < pts.length; i++) {
    if (distToSegment(pageX, pageY, pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y) <= threshold) {
      return true;
    }
  }
  return false;
}

function drawSmoothStroke(
  ctx: CanvasRenderingContext2D,
  stroke: DrawnStroke,
  scrollX: number,
  scrollY: number
) {
  const pts = stroke.points;
  if (pts.length === 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke.color;
  ctx.fillStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  ctx.globalAlpha = stroke.tool === 'highlighter' ? 0.36 : 0.96;
  if (stroke.tool === 'highlighter') {
    ctx.globalCompositeOperation = 'multiply';
  }

  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x - scrollX, pts[0].y - scrollY, stroke.width / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(pts[0].x - scrollX, pts[0].y - scrollY);
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2 - scrollX;
    const midY = (pts[i].y + pts[i + 1].y) / 2 - scrollY;
    ctx.quadraticCurveTo(pts[i].x - scrollX, pts[i].y - scrollY, midX, midY);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x - scrollX, last.y - scrollY);
  ctx.stroke();
  ctx.restore();
}

export const ProjectorAnnotationLayer: React.FC<ProjectorAnnotationLayerProps> = ({
  active,
  resetKey,
}) => {
  const [tool, setTool] = useState<AnnotationTool>('laser');
  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0].value);
  const [highlighterColor, setHighlighterColor] = useState<string>(HIGHLIGHTER_COLORS[0].value);
  const [sizeIdx, setSizeIdx] = useState<number>(1);
  const [strokesVisible, setStrokesVisible] = useState<boolean>(true);
  const [strokeCount, setStrokeCount] = useState<number>(0);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);

  const inkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const laserCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const contextMenuRef = useRef<HTMLDivElement | null>(null);

  const strokesRef = useRef<DrawnStroke[]>([]);
  const activeStrokeRef = useRef<DrawnStroke | null>(null);
  const isErasingRef = useRef<boolean>(false);
  const laserTrailRef = useRef<LaserPoint[]>([]);
  const laserCursorRef = useRef<{ x: number; y: number } | null>(null);
  const laserRafRef = useRef<number | null>(null);

  const activeColor = tool === 'highlighter' ? highlighterColor : penColor;
  const activeWidth =
    tool === 'highlighter'
      ? HIGHLIGHTER_WIDTHS[sizeIdx]?.value ?? 24
      : PEN_WIDTHS[sizeIdx]?.value ?? 5;

  // Render all document-anchored ink strokes onto the viewport-sized canvas
  const renderInkCanvas = useCallback(() => {
    const canvas = inkCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (!strokesVisible) return;

    const scrollX = window.scrollX;
    const scrollY = window.scrollY;

    for (const stroke of strokesRef.current) {
      drawSmoothStroke(ctx, stroke, scrollX, scrollY);
    }
    if (activeStrokeRef.current) {
      drawSmoothStroke(ctx, activeStrokeRef.current, scrollX, scrollY);
    }
  }, [strokesVisible]);

  // Reset annotations when navigating to another topic/section or leaving Projector Mode
  useEffect(() => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    laserTrailRef.current = [];
    setStrokeCount(0);
    setContextMenu(null);
    if (!active) {
      setTool('laser');
    }
    renderInkCanvas();
  }, [active, resetKey, renderInkCanvas]);

  // Re-render ink when scrolling, resizing, or toggling visibility
  useEffect(() => {
    if (!active) return;
    renderInkCanvas();

    const handleScrollOrResize = () => {
      renderInkCanvas();
    };
    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [active, renderInkCanvas]);

  // Live Pointer Overlay: Laser trail in Laser mode, glowing colored pointer nib in Pen/Highlighter mode, eraser ring in Eraser mode
  useEffect(() => {
    if (!active || tool === 'cursor') {
      laserTrailRef.current = [];
      laserCursorRef.current = null;
      const lc = laserCanvasRef.current;
      if (lc) {
        const ctx = lc.getContext('2d');
        ctx?.clearRect(0, 0, lc.width, lc.height);
      }
      return;
    }

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      laserCursorRef.current = { x: e.clientX, y: e.clientY };
      if (tool === 'laser') {
        laserTrailRef.current.push({ x: e.clientX, y: e.clientY, t: now });
        if (laserTrailRef.current.length > 60) {
          laserTrailRef.current.shift();
        }
      }
    };

    const handlePointerLeave = () => {
      laserCursorRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);

    const drawPointerFrame = (now: number) => {
      const canvas = laserCanvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
          canvas.style.width = `${w}px`;
          canvas.style.height = `${h}px`;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);

          const cur = laserCursorRef.current;

          if (tool === 'laser') {
            laserTrailRef.current = laserTrailRef.current.filter(
              (pt) => now - pt.t <= LASER_TRAIL_MS
            );
            const trail = laserTrailRef.current;
            for (let i = 1; i < trail.length; i++) {
              const p0 = trail[i - 1];
              const p1 = trail[i];
              const age = (now - p1.t) / LASER_TRAIL_MS;
              const alpha = Math.max(0, 1 - age);
              ctx.save();
              ctx.lineCap = 'round';
              ctx.strokeStyle = penColor;
              ctx.globalAlpha = alpha * 0.55;
              ctx.lineWidth = 2 + alpha * 6;
              ctx.shadowColor = penColor;
              ctx.shadowBlur = 10;
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.stroke();
              ctx.restore();
            }

            if (cur) {
              ctx.save();
              ctx.beginPath();
              ctx.arc(cur.x, cur.y, 13, 0, Math.PI * 2);
              ctx.fillStyle = penColor;
              ctx.globalAlpha = 0.22;
              ctx.fill();

              ctx.beginPath();
              ctx.arc(cur.x, cur.y, 6.5, 0, Math.PI * 2);
              ctx.fillStyle = penColor;
              ctx.globalAlpha = 0.95;
              ctx.shadowColor = penColor;
              ctx.shadowBlur = 14;
              ctx.fill();

              ctx.beginPath();
              ctx.arc(cur.x, cur.y, 2.6, 0, Math.PI * 2);
              ctx.fillStyle = '#ffffff';
              ctx.globalAlpha = 1;
              ctx.shadowBlur = 0;
              ctx.fill();
              ctx.restore();
            }
          } else if (cur && tool === 'pen') {
            // Live colored pointer nib so students see where you point AND press-drag writes immediately
            const nibR = Math.max(4, activeWidth * 0.75);
            ctx.save();
            ctx.beginPath();
            ctx.arc(cur.x, cur.y, nibR + 6, 0, Math.PI * 2);
            ctx.fillStyle = penColor;
            ctx.globalAlpha = 0.2;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(cur.x, cur.y, nibR, 0, Math.PI * 2);
            ctx.fillStyle = penColor;
            ctx.globalAlpha = 0.95;
            ctx.shadowColor = penColor;
            ctx.shadowBlur = 8;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(cur.x, cur.y, nibR + 1.2, 0, Math.PI * 2);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6;
            ctx.globalAlpha = 0.95;
            ctx.shadowBlur = 0;
            ctx.stroke();
            ctx.restore();
          } else if (cur && tool === 'highlighter') {
            const r = Math.max(8, activeWidth * 0.5);
            ctx.save();
            ctx.beginPath();
            ctx.arc(cur.x, cur.y, r, 0, Math.PI * 2);
            ctx.fillStyle = highlighterColor;
            ctx.globalAlpha = 0.4;
            ctx.fill();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.4;
            ctx.globalAlpha = 0.65;
            ctx.stroke();
            ctx.restore();
          } else if (cur && tool === 'eraser') {
            ctx.save();
            ctx.beginPath();
            ctx.arc(cur.x, cur.y, 14, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.globalAlpha = 0.45;
            ctx.fill();
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 1.8;
            ctx.setLineDash([4, 3]);
            ctx.globalAlpha = 0.9;
            ctx.stroke();
            ctx.restore();
          }
        }
      }
      laserRafRef.current = requestAnimationFrame(drawPointerFrame);
    };

    laserRafRef.current = requestAnimationFrame(drawPointerFrame);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      if (laserRafRef.current !== null) {
        cancelAnimationFrame(laserRafRef.current);
      }
    };
  }, [active, tool, penColor, highlighterColor, activeWidth]);

  const handleUndo = useCallback(() => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    renderInkCanvas();
  }, [renderInkCanvas]);

  const handleClear = useCallback(() => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    renderInkCanvas();
  }, [renderInkCanvas]);

  // Classroom keyboard shortcuts (only active in Projector Mode & outside inputs)
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (e.key === 'Escape') {
        if (contextMenu) {
          setContextMenu(null);
          return;
        }
        setTool('cursor');
      } else if (k === 'v') {
        setContextMenu(null);
        setTool('cursor');
      } else if (k === 'l') {
        setContextMenu(null);
        setTool('laser');
      } else if (k === 'p') {
        setContextMenu(null);
        setTool('pen');
        setStrokesVisible(true);
      } else if (k === 'h') {
        setContextMenu(null);
        setTool('highlighter');
        setStrokesVisible(true);
      } else if (k === 'e') {
        setContextMenu(null);
        setTool('eraser');
        setStrokesVisible(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, handleUndo, contextMenu]);

  // Right-click anywhere on screen in Projector Mode to open the Color & Pointer Menu
  useEffect(() => {
    if (!active) return;
    const onContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      setContextMenu({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('contextmenu', onContextMenu);
    return () => window.removeEventListener('contextmenu', onContextMenu);
  }, [active]);

  // Clamp right-click popover cleanly inside the visible projector viewport
  useLayoutEffect(() => {
    const el = contextMenuRef.current;
    if (!contextMenu || !el) return;
    const rect = el.getBoundingClientRect();
    const pad = 12;
    const clampedX = Math.max(pad, Math.min(contextMenu.x, window.innerWidth - rect.width - pad));
    const clampedY = Math.max(pad, Math.min(contextMenu.y, window.innerHeight - rect.height - pad));
    el.style.transform = `translate3d(${Math.round(clampedX)}px, ${Math.round(clampedY)}px, 0)`;
  }, [contextMenu]);

  // Pointer drawing & erasing handlers on the interactive ink canvas
  const isDrawingMode = tool === 'pen' || tool === 'highlighter' || tool === 'eraser';

  const eraseAt = (pageX: number, pageY: number) => {
    const before = strokesRef.current.length;
    if (before === 0) return;
    const remaining = strokesRef.current.filter((s) => !strokeHitTest(s, pageX, pageY, 14));
    if (remaining.length !== before) {
      strokesRef.current = remaining;
      setStrokeCount(remaining.length);
      renderInkCanvas();
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode || e.button === 2) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pageX = e.clientX + window.scrollX;
    const pageY = e.clientY + window.scrollY;

    if (tool === 'eraser') {
      isErasingRef.current = true;
      eraseAt(pageX, pageY);
      return;
    }

    if (!strokesVisible) setStrokesVisible(true);

    activeStrokeRef.current = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      tool,
      color: activeColor,
      width: activeWidth,
      points: [{ x: pageX, y: pageY }],
    };
    renderInkCanvas();
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pageX = e.clientX + window.scrollX;
    const pageY = e.clientY + window.scrollY;

    if (tool === 'eraser' && isErasingRef.current) {
      eraseAt(pageX, pageY);
      return;
    }

    if (!activeStrokeRef.current) return;
    const pts = activeStrokeRef.current.points;
    const prev = pts[pts.length - 1];
    if (!prev || Math.hypot(pageX - prev.x, pageY - prev.y) >= 2) {
      pts.push({ x: pageX, y: pageY });
      renderInkCanvas();
    }
  };

  const finishPointerStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (isErasingRef.current) {
      isErasingRef.current = false;
      return;
    }
    if (activeStrokeRef.current) {
      strokesRef.current = [...strokesRef.current, activeStrokeRef.current];
      activeStrokeRef.current = null;
      setStrokeCount(strokesRef.current.length);
      renderInkCanvas();
    }
  };

  if (!active) return null;

  return (
    <>
      {/* Layer 1: Document-Anchored Ink & Highlighter Canvas */}
      <canvas
        ref={inkCanvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={finishPointerStroke}
        onPointerCancel={finishPointerStroke}
        aria-label="Projector screen annotation canvas"
        className={`fixed inset-0 z-30 touch-none ${
          isDrawingMode ? 'pointer-events-auto' : 'pointer-events-none'
        } ${
          tool === 'pen' || tool === 'highlighter'
            ? 'cursor-crosshair'
            : tool === 'eraser'
            ? 'cursor-cell'
            : ''
        }`}
      />

      {/* Layer 2: Live Laser Pointer Overlay (Always Non-Blocking) */}
      <canvas
        ref={laserCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[45] pointer-events-none"
      />

      {/* Layer 3: Right-Click Color & Pointer Quick Menu (Projector Mode) */}
      {contextMenu && (
        <>
          <div
            aria-hidden="true"
            onPointerDown={(e) => {
              if (e.button === 2) return;
              setContextMenu(null);
            }}
            className="fixed inset-0 z-[48]"
          />
          <div
            ref={contextMenuRef}
            role="menu"
            aria-label="Pointer color and tool menu"
            className="fixed top-0 left-0 z-[49] w-80 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-slate-700 text-white shadow-2xl p-3 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300">
                Pointer &amp; Pen Colors
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Right-click menu
              </span>
            </div>

            {/* Pen Writing Colors (7 colors) */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-semibold uppercase tracking-wide text-slate-400">
                Write Pen Colors
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {PEN_COLORS.map((c) => {
                  const selected =
                    (tool === 'pen' || tool === 'laser') && penColor === c.value;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setPenColor(c.value);
                        setTool('pen');
                        setStrokesVisible(true);
                        setContextMenu(null);
                      }}
                      className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                        selected
                          ? 'bg-slate-700 text-white ring-1 ring-white/70'
                          : 'bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${c.swatchClass}`} />
                      <span className="truncate">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Highlighter Marker Colors */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono font-semibold uppercase tracking-wide text-slate-400">
                Highlighter Colors
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {HIGHLIGHTER_COLORS.map((c) => {
                  const selected = tool === 'highlighter' && highlighterColor === c.value;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setHighlighterColor(c.value);
                        setTool('highlighter');
                        setStrokesVisible(true);
                        setContextMenu(null);
                      }}
                      className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                        selected
                          ? 'bg-slate-700 text-white ring-1 ring-amber-300'
                          : 'bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${c.swatchClass}`} />
                      <span className="truncate">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tools Row */}
            <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-slate-800">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setTool('pen');
                  setStrokesVisible(true);
                  setContextMenu(null);
                }}
                className={`flex flex-col items-center gap-1 py-1.5 rounded-lg text-[10px] font-semibold transition-colors ${
                  tool === 'pen'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Pen</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setTool('laser');
                  setContextMenu(null);
                }}
                className={`flex flex-col items-center gap-1 py-1.5 rounded-lg text-[10px] font-semibold transition-colors ${
                  tool === 'laser'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-rose-400 ring-2 ring-white/80 my-0.5" />
                <span>Laser</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setTool('eraser');
                  setContextMenu(null);
                }}
                className={`flex flex-col items-center gap-1 py-1.5 rounded-lg text-[10px] font-semibold transition-colors ${
                  tool === 'eraser'
                    ? 'bg-slate-200 text-slate-900'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Erase</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setTool('cursor');
                  setContextMenu(null);
                }}
                className={`flex flex-col items-center gap-1 py-1.5 rounded-lg text-[10px] font-semibold transition-colors ${
                  tool === 'cursor'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <MousePointer2 className="w-3.5 h-3.5" />
                <span>Cursor</span>
              </button>
            </div>

            {/* Stroke Width + Undo / Clear Footer */}
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800">
              <div className="flex items-center gap-1">
                {(['S', 'M', 'L'] as const).map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => {
                      setSizeIdx(idx);
                      setContextMenu(null);
                    }}
                    className={`w-7 h-7 rounded-lg text-[11px] font-mono font-bold transition-colors ${
                      sizeIdx === idx
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={strokeCount === 0}
                  onClick={() => {
                    handleUndo();
                    setContextMenu(null);
                  }}
                  title="Undo Last Stroke (Ctrl+Z)"
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 disabled:opacity-35 transition-colors"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>Undo</span>
                </button>
                <button
                  type="button"
                  disabled={strokeCount === 0}
                  onClick={() => {
                    setStrokesVisible((v) => !v);
                    setContextMenu(null);
                  }}
                  title={strokesVisible ? 'Hide Drawings' : 'Show Drawings'}
                  aria-label={strokesVisible ? 'Hide drawings' : 'Show drawings'}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-35 transition-colors"
                >
                  {strokesVisible ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                  )}
                </button>
                <button
                  type="button"
                  disabled={strokeCount === 0}
                  onClick={() => {
                    handleClear();
                    setContextMenu(null);
                  }}
                  title="Clear All Drawings"
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/35 text-[11px] font-semibold text-rose-300 disabled:opacity-35 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};
