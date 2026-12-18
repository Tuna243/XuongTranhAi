import {
  AlertCircle,
  ArrowRight,
  Camera,
  Check,
  Circle,
  Clock,
  Eraser,
  FlipHorizontal2,
  Loader2,
  MessageCircle,
  Minus,
  Move,
  Pause,
  Pencil,
  Play,
  Redo2,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Undo2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AUTODRAW_CATALOG, AUTODRAW_CATALOG_BY_ID } from "../data/autoDrawLibrary";
import { CLASS_GUIDES } from "../data/lessonData";
import type { DrawMethod, PanelIndex, StoryProject, VectorShapeItem } from "../types";
import {
  BUBBLE_FILL_PRESETS,
  BUBBLE_STYLE_OPTIONS,
  drawComicBubbleOnCanvas,
  getBubbleSvgPaths,
  QUICK_FX_TEXTS,
  type BubbleEffectType,
  type BubbleRenderConfig,
} from "../utils/comicBubbles";
import { PaperCapturePanel } from "./PaperCapturePanel";

interface DrawingStudioProps {
  project: StoryProject;
  activePanel: PanelIndex;
  onSelectPanel: (idx: PanelIndex) => void;
  onUpdateProject: (updater: (prev: StoryProject) => StoryProject) => void;
  onGoToComposer: () => void;
}

type FreehandTool = "pen" | "eraser" | "line" | "rect" | "circle";

interface PendingStamp {
  kind: "vector" | "image" | "bubble";
  label: string;
  paths?: string[];
  imageUrl?: string;
  bubbleConfig?: BubbleRenderConfig;
  x: number; // 0..800
  y: number; // 0..600
  size: number; // px width (height = size for vector/image, size * 0.6 for bubble)
  color: string;
  sourceMethod: "freehand" | "autodraw" | "paper_camera";
}

const CANVAS_W = 800;
const CANVAS_H = 600;

const STROKE_COLORS = [
  "#0f172a",
  "#475569",
  "#1d4ed8",
  "#0284c7",
  "#059669",
  "#16a34a",
  "#d97706",
  "#ea580c",
  "#dc2626",
  "#db2777",
  "#7c3aed",
  "#92400e",
];

const CANVAS_BACKGROUNDS = [
  { color: "#ffffff", label: "Giấy trắng" },
  { color: "#f0f9ff", label: "Trời xanh" },
  { color: "#ecfdf5", label: "Cỏ nhạt" },
  { color: "#fffbeb", label: "Nắng ấm" },
  { color: "#f8fafc", label: "Xám sáng" },
];

const BRUSH_SIZES = [
  { size: 3, label: "Mảnh" },
  { size: 6, label: "Vừa" },
  { size: 12, label: "Đậm" },
  { size: 22, label: "Tô màu" },
];

export function DrawingStudio({
  project,
  activePanel,
  onSelectPanel,
  onUpdateProject,
  onGoToComposer,
}: DrawingStudioProps) {
  const panel = project.panels[activePanel];
  const guide = CLASS_GUIDES[activePanel];

  // Exactly 3 allowed drawing methods
  const [drawMethod, setDrawMethod] = useState<DrawMethod>("freehand");
  const [tool, setTool] = useState<FreehandTool>("pen");
  const [strokeColor, setStrokeColor] = useState<string>("#0f172a");
  const [brushSize, setBrushSize] = useState<number>(6);
  const [bubbleText, setBubbleText] = useState<string>("");
  const [bubbleStyle, setBubbleStyle] = useState<BubbleEffectType>("speech");
  const [bubbleBgColor, setBubbleBgColor] = useState<string>("#ffffff");
  const [bubbleTextColor, setBubbleTextColor] = useState<string>("#0f172a");
  const [bubbleBorderColor, setBubbleBorderColor] = useState<string>("#0f172a");
  const [bubbleTailSide, setBubbleTailSide] = useState<"left" | "right">("left");

  // Optional 6-minute classroom countdown timer for Activity 3
  const [secondsLeft, setSecondsLeft] = useState(360);
  const [timerRunning, setTimerRunning] = useState(false);

  // Canvas & Undo/Redo stacks per active panel session
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const startPointRef = useRef<{ x: number; y: number } | null>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const shapeSnapshotRef = useRef<ImageData | null>(null);
  const autoDrawBaseSnapshotRef = useRef<string | null>(null);
  const autoDrawTimerRef = useRef<number | null>(null);

  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);

  // AutoDraw state (directly inside the app — never leaves app)
  const [autoDrawLoading, setAutoDrawLoading] = useState(false);
  const [autoDrawError, setAutoDrawError] = useState<string | null>(null);
  const [autoDrawLabel, setAutoDrawLabel] = useState<string>("");
  const [autoDrawSuggestions, setAutoDrawSuggestions] = useState<VectorShapeItem[]>([]);
  const [hasAutoDrawSketch, setHasAutoDrawSketch] = useState(false);

  // Movable & resizable stamp before committing onto canvas (for AutoDraw & Paper Scan)
  const [pendingStamp, setPendingStamp] = useState<PendingStamp | null>(null);
  const [draggingStamp, setDraggingStamp] = useState(false);
  const stampDragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const paintBlankCanvas = useCallback((ctx: CanvasRenderingContext2D, bgColor: string) => {
    ctx.save();
    ctx.fillStyle = bgColor || "#ffffff";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.restore();
  }, []);

  // Load the selected panel's saved artwork onto canvas whenever switching K1/K2/K3
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setPendingStamp(null);
    setHasAutoDrawSketch(false);
    setAutoDrawError(null);
    setAutoDrawLabel("");
    autoDrawBaseSnapshotRef.current = null;

    if (panel.artworkDataUrl) {
      const img = new Image();
      img.onload = () => {
        paintBlankCanvas(ctx, panel.canvasBackgroundColor);
        ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
        const initialUrl = canvas.toDataURL("image/png");
        setHistory([initialUrl]);
        setHistoryIdx(0);
      };
      img.src = panel.artworkDataUrl;
    } else {
      paintBlankCanvas(ctx, panel.canvasBackgroundColor);
      const blankUrl = canvas.toDataURL("image/png");
      setHistory([blankUrl]);
      setHistoryIdx(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePanel]);

  const syncCanvasToProject = useCallback(
    (
      dataUrl: string,
      methodUsed?: DrawMethod,
      extraAutoDrawNote?: string,
      extraPaperNote?: string
    ) => {
      onUpdateProject((prev) => {
        const nextPanels = [...prev.panels] as StoryProject["panels"];
        const current = nextPanels[activePanel];
        const nextMethods =
          methodUsed && !current.usedMethods.includes(methodUsed)
            ? [...current.usedMethods, methodUsed]
            : current.usedMethods;
        const nextAutoNotes =
          extraAutoDrawNote && !current.autoDrawNotes.includes(extraAutoDrawNote)
            ? [...current.autoDrawNotes, extraAutoDrawNote]
            : current.autoDrawNotes;
        const nextPaperNotes =
          extraPaperNote && !current.paperScanNotes.includes(extraPaperNote)
            ? [...current.paperScanNotes, extraPaperNote]
            : current.paperScanNotes;

        nextPanels[activePanel] = {
          ...current,
          artworkDataUrl: dataUrl,
          usedMethods: nextMethods,
          autoDrawNotes: nextAutoNotes,
          paperScanNotes: nextPaperNotes,
        };
        return { ...prev, panels: nextPanels };
      });
    },
    [activePanel, onUpdateProject]
  );

  const pushHistory = useCallback(
    (methodUsed?: DrawMethod, autoDrawNote?: string, paperNote?: string) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dataUrl = canvas.toDataURL("image/png");
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIdx + 1);
        const next = [...sliced, dataUrl].slice(-25);
        setHistoryIdx(next.length - 1);
        return next;
      });
      syncCanvasToProject(dataUrl, methodUsed, autoDrawNote, paperNote);
    },
    [historyIdx, syncCanvasToProject]
  );

  const restoreCanvasFromDataUrl = useCallback(
    (dataUrl: string) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
      };
      img.src = dataUrl;
    },
    []
  );

  const handleUndo = () => {
    if (historyIdx <= 0) return;
    const targetIdx = historyIdx - 1;
    const url = history[targetIdx];
    setHistoryIdx(targetIdx);
    restoreCanvasFromDataUrl(url);
    syncCanvasToProject(url);
  };

  const handleRedo = () => {
    if (historyIdx >= history.length - 1) return;
    const targetIdx = historyIdx + 1;
    const url = history[targetIdx];
    setHistoryIdx(targetIdx);
    restoreCanvasFromDataUrl(url);
    syncCanvasToProject(url);
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    paintBlankCanvas(ctx, panel.canvasBackgroundColor);
    setPendingStamp(null);
    setHasAutoDrawSketch(false);
    autoDrawBaseSnapshotRef.current = null;
    pushHistory();
  };

  const handleChangeBackground = (bgColor: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Preserve existing non-background pixels cleanly by compositing?
    // If canvas is empty or user changes bg, tint empty areas cleanly.
    onUpdateProject((prev) => {
      const nextPanels = [...prev.panels] as StoryProject["panels"];
      nextPanels[activePanel] = {
        ...nextPanels[activePanel],
        canvasBackgroundColor: bgColor,
      };
      return { ...prev, panels: nextPanels };
    });

    // Replace pure previous background color pixels with new background color
    const imgData = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const data = imgData.data;
    const parseHex = (hex: string) => [
      parseInt(hex.slice(1, 3), 16),
      parseInt(hex.slice(3, 5), 16),
      parseInt(hex.slice(5, 7), 16),
    ];
    const [or, og, ob] = parseHex(panel.canvasBackgroundColor || "#ffffff");
    const [nr, ng, nb] = parseHex(bgColor);

    for (let i = 0; i < data.length; i += 4) {
      if (
        Math.abs(data[i] - or) <= 6 &&
        Math.abs(data[i + 1] - og) <= 6 &&
        Math.abs(data[i + 2] - ob) <= 6
      ) {
        data[i] = nr;
        data[i + 1] = ng;
        data[i + 2] = nb;
      }
    }
    ctx.putImageData(imgData, 0, 0);
    pushHistory();
  };

  const triggerAutoDrawRecognition = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setAutoDrawLoading(true);
    setAutoDrawError(null);

    try {
      const sketchBase64 = canvas.toDataURL("image/png");
      const response = await fetch("/api/autodraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: sketchBase64,
          catalogIds: AUTODRAW_CATALOG.map((item) => item.id),
          contextHint: `${guide.classTitle} — ${panel.exampleText || guide.shortPrompt}`,
        }),
      });

      const payload = (await response.json()) as {
        recognizedLabel?: string;
        matchedIds?: string[];
        customSuggestions?: Array<{ id: string; label: string; paths: string[] }>;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error || "Không thể nhận diện nét vẽ AutoDraw.");
      }

      const catalogMatches: VectorShapeItem[] = (payload.matchedIds || [])
        .map((id) => AUTODRAW_CATALOG_BY_ID[id])
        .filter((item): item is VectorShapeItem => Boolean(item));

      const aiCustom: VectorShapeItem[] = (payload.customSuggestions || []).map((item) => ({
        id: item.id,
        label: item.label,
        category: "đồ vật & cảnh",
        paths: item.paths,
        isCustomAi: true,
      }));

      setAutoDrawLabel(payload.recognizedLabel || "Nét vẽ phác thảo");
      setAutoDrawSuggestions([...catalogMatches, ...aiCustom]);
    } catch (err) {
      setAutoDrawError(
        err instanceof Error ? err.message : "Lỗi kết nối khi nhận diện AutoDraw."
      );
    } finally {
      setAutoDrawLoading(false);
    }
  }, [guide.classTitle, guide.shortPrompt, panel.exampleText]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drawMethod === "paper_camera") return;
    if (pendingStamp) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);

    // In AutoDraw mode, save the base snapshot before the first rough sketch stroke
    if (drawMethod === "autodraw" && !autoDrawBaseSnapshotRef.current) {
      autoDrawBaseSnapshotRef.current = canvas.toDataURL("image/png");
    }

    if (autoDrawTimerRef.current) {
      window.clearTimeout(autoDrawTimerRef.current);
      autoDrawTimerRef.current = null;
    }

    isDrawingRef.current = true;
    startPointRef.current = pt;
    lastPointRef.current = pt;

    const activeTool: FreehandTool = drawMethod === "autodraw" ? "pen" : tool;

    if (activeTool === "line" || activeTool === "rect" || activeTool === "circle") {
      shapeSnapshotRef.current = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.arc(
        pt.x,
        pt.y,
        (activeTool === "eraser" ? brushSize * 2.2 : brushSize) / 2,
        0,
        Math.PI * 2
      );
      ctx.fillStyle =
        activeTool === "eraser" ? panel.canvasBackgroundColor || "#ffffff" : strokeColor;
      ctx.fill();
      ctx.restore();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pt = getCanvasPoint(e);
    const activeTool: FreehandTool = drawMethod === "autodraw" ? "pen" : tool;

    if (activeTool === "pen" || activeTool === "eraser") {
      const prev = lastPointRef.current ?? pt;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.strokeStyle =
        activeTool === "eraser" ? panel.canvasBackgroundColor || "#ffffff" : strokeColor;
      ctx.lineWidth = activeTool === "eraser" ? brushSize * 2.4 : brushSize;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.restore();
      lastPointRef.current = pt;
      return;
    }

    if (shapeSnapshotRef.current && startPointRef.current) {
      ctx.putImageData(shapeSnapshotRef.current, 0, 0);
      const s = startPointRef.current;
      ctx.save();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = brushSize;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      if (activeTool === "line") {
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(pt.x, pt.y);
      } else if (activeTool === "rect") {
        ctx.rect(s.x, s.y, pt.x - s.x, pt.y - s.y);
      } else if (activeTool === "circle") {
        const rx = Math.abs(pt.x - s.x) / 2;
        const ry = Math.abs(pt.y - s.y) / 2;
        const cx = (s.x + pt.x) / 2;
        const cy = (s.y + pt.y) / 2;
        ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.restore();
    }
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    startPointRef.current = null;
    lastPointRef.current = null;
    shapeSnapshotRef.current = null;

    if (drawMethod === "autodraw") {
      setHasAutoDrawSketch(true);
      pushHistory("freehand");
      // Debounce 800ms so student can draw 2-3 quick strokes before AutoDraw suggests
      autoDrawTimerRef.current = window.setTimeout(() => {
        void triggerAutoDrawRecognition();
      }, 800);
    } else {
      pushHistory("freehand");
    }
  };

  const handleSelectBubbleStyle = (styleId: BubbleEffectType) => {
    setBubbleStyle(styleId);
    const meta = BUBBLE_STYLE_OPTIONS.find((item) => item.id === styleId);
    if (meta) {
      setBubbleBgColor(meta.defaultBg);
      setBubbleTextColor(meta.defaultText);
      setBubbleBorderColor(meta.defaultBorder);
      if (pendingStamp && pendingStamp.kind === "bubble" && pendingStamp.bubbleConfig) {
        setPendingStamp({
          ...pendingStamp,
          label: meta.label,
          bubbleConfig: {
            ...pendingStamp.bubbleConfig,
            style: styleId,
            bgColor: meta.defaultBg,
            textColor: meta.defaultText,
            borderColor: meta.defaultBorder,
          },
        });
      }
    }
  };

  const handlePlaceEffectBubble = (overrideText?: string) => {
    const clean = (overrideText ?? bubbleText).trim();
    if (!clean) return;
    const meta =
      BUBBLE_STYLE_OPTIONS.find((item) => item.id === bubbleStyle) ??
      BUBBLE_STYLE_OPTIONS[0];

    setPendingStamp({
      kind: "bubble",
      label: meta.label,
      bubbleConfig: {
        style: bubbleStyle,
        text: clean,
        bgColor: bubbleBgColor,
        textColor: bubbleTextColor,
        borderColor: bubbleBorderColor,
        tailSide: bubbleTailSide,
      },
      x: CANVAS_W / 2,
      y: 155,
      size: clean.length > 26 ? 380 : 300,
      color: bubbleBorderColor,
      sourceMethod: "freehand",
    });
    if (overrideText !== undefined) {
      setBubbleText(clean);
    }
  };

  // Selecting an AutoDraw suggestion replaces rough sketch strokes with a movable vector stamp!
  const handleSelectAutoDrawSuggestion = (shape: VectorShapeItem) => {
    if (autoDrawBaseSnapshotRef.current) {
      restoreCanvasFromDataUrl(autoDrawBaseSnapshotRef.current);
    }
    setPendingStamp({
      kind: "vector",
      label: shape.label,
      paths: shape.paths,
      x: CANVAS_W / 2,
      y: CANVAS_H / 2,
      size: 230,
      color: strokeColor,
      sourceMethod: "autodraw",
    });
  };

  const handleInsertPaperImage = (dataUrl: string, label: string) => {
    setDrawMethod("freehand");
    setPendingStamp({
      kind: "image",
      label,
      imageUrl: dataUrl,
      x: CANVAS_W / 2,
      y: CANVAS_H / 2,
      size: 320,
      color: strokeColor,
      sourceMethod: "paper_camera",
    });
  };

  const handleInsertPaperVector = (paths: string[], label: string) => {
    setDrawMethod("freehand");
    setPendingStamp({
      kind: "vector",
      label,
      paths,
      x: CANVAS_W / 2,
      y: CANVAS_H / 2,
      size: 240,
      color: strokeColor,
      sourceMethod: "paper_camera",
    });
  };

  const commitPendingStamp = async () => {
    if (!pendingStamp) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (pendingStamp.kind === "vector" && pendingStamp.paths) {
      ctx.save();
      const scale = pendingStamp.size / 120;
      ctx.translate(
        pendingStamp.x - pendingStamp.size / 2,
        pendingStamp.y - pendingStamp.size / 2
      );
      ctx.scale(scale, scale);
      ctx.strokeStyle = pendingStamp.color;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const pathStr of pendingStamp.paths) {
        const path2d = new Path2D(pathStr);
        ctx.stroke(path2d);
      }
      ctx.restore();
    } else if (pendingStamp.kind === "image" && pendingStamp.imageUrl) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          const ratio = img.width / img.height;
          let drawW = pendingStamp.size;
          let drawH = pendingStamp.size;
          if (ratio > 1) {
            drawH = pendingStamp.size / ratio;
          } else {
            drawW = pendingStamp.size * ratio;
          }
          ctx.drawImage(
            img,
            pendingStamp.x - drawW / 2,
            pendingStamp.y - drawH / 2,
            drawW,
            drawH
          );
          resolve();
        };
        img.onerror = () => resolve();
        img.src = pendingStamp.imageUrl!;
      });
    } else if (pendingStamp.kind === "bubble" && pendingStamp.bubbleConfig) {
      drawComicBubbleOnCanvas(
        ctx,
        pendingStamp.bubbleConfig,
        pendingStamp.x,
        pendingStamp.y,
        pendingStamp.size
      );
    }

    const label = pendingStamp.label;
    const source = pendingStamp.sourceMethod;
    setPendingStamp(null);
    setHasAutoDrawSketch(false);
    autoDrawBaseSnapshotRef.current = null;

    if (source === "autodraw") {
      pushHistory("autodraw", label, undefined);
    } else if (source === "paper_camera") {
      pushHistory("paper_camera", undefined, label);
    } else {
      pushHistory("freehand");
    }
  };

  const cancelPendingStamp = () => {
    setPendingStamp(null);
    autoDrawBaseSnapshotRef.current = null;
  };

  // Drag handler for pending stamp overlay
  const handleStampPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pendingStamp || !canvasRef.current) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = canvasRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const py = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
    stampDragOffsetRef.current = {
      dx: px - pendingStamp.x,
      dy: py - pendingStamp.y,
    };
    setDraggingStamp(true);
  };

  const handleStampPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingStamp || !pendingStamp || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const py = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
    setPendingStamp((prev) =>
      prev
        ? {
            ...prev,
            x: Math.max(40, Math.min(CANVAS_W - 40, px - stampDragOffsetRef.current.dx)),
            y: Math.max(40, Math.min(CANVAS_H - 40, py - stampDragOffsetRef.current.dy)),
          }
        : null
    );
  };

  const handleStampPointerUp = () => {
    setDraggingStamp(false);
  };

  // Default helpful starter shapes for the active learning class when AutoDraw tab opens
  const quickClassSuggestions = AUTODRAW_CATALOG.filter((item) => {
    if (activePanel === 0) return item.category === "lớp 1: đáp án" || item.category === "nhân vật";
    if (activePanel === 1) return item.category === "lớp 2: khám phá" || item.category === "nhân vật";
    return item.category === "lớp 3: thử thách" || item.category === "nhân vật";
  });

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="mx-auto max-w-[1360px] space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header Row: Panel Switcher (K1 / K2 / K3) + 6-min Timer */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 xl:flex-row xl:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>Tiết 10 · Hoạt động 3</span>
            <span aria-hidden="true">·</span>
            <span>Vẽ nhân vật và cảnh cho 3 khung</span>
            <span aria-hidden="true">·</span>
            <span>Máy {project.tabletNumber}</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Đang vẽ {guide.panelKey}: {guide.classTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Panel Switcher K1 - K2 - K3 */}
          <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 p-1">
            {CLASS_GUIDES.map((g, idx) => {
              const pIdx = idx as PanelIndex;
              const isSelected = activePanel === pIdx;
              const hasArt = Boolean(project.panels[pIdx].artworkDataUrl);
              return (
                <button
                  key={g.panelKey}
                  type="button"
                  onClick={() => onSelectPanel(pIdx)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    isSelected
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span style={{ color: g.accentHex }}>{g.panelKey}</span>
                  <span className="hidden sm:inline">{g.classTitle}</span>
                  {hasArt && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                </button>
              );
            })}
          </div>

          {/* 6-minute Classroom Timer */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5">
            <Clock className="h-4 w-4 text-slate-500" />
            <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">
              {formatTimer(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((v) => !v)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
              aria-label={timerRunning ? "Tạm dừng đồng hồ" : "Chạy đồng hồ 6 phút"}
            >
              {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(360);
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Đặt lại 6 phút"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ONLY 3 Drawing Methods Selector */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <button
          type="button"
          onClick={() => setDrawMethod("freehand")}
          className={`flex min-h-[64px] items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
            drawMethod === "freehand"
              ? "border-blue-700 bg-blue-50/70 ring-1 ring-blue-700"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              drawMethod === "freehand"
                ? "bg-blue-700 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            <Pencil className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">Cách 1 · Tự vẽ trực tiếp</div>
            <div className="text-xs text-slate-600">
              Vẽ bằng bút màu, hình khối, tẩy và thêm chữ ngay trên khung
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setDrawMethod("autodraw")}
          className={`flex min-h-[64px] items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
            drawMethod === "autodraw"
              ? "border-blue-700 bg-blue-50/70 ring-1 ring-blue-700"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              drawMethod === "autodraw"
                ? "bg-blue-700 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">Cách 2 · AutoDraw tại chỗ</div>
            <div className="text-xs text-slate-600">
              Vẽ phác ngay tại đây — máy tự gợi ý hình vẽ đẹp & ghi nguồn AI
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setDrawMethod("paper_camera")}
          className={`flex min-h-[64px] items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
            drawMethod === "paper_camera"
              ? "border-blue-700 bg-blue-50/70 ring-1 ring-blue-700"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              drawMethod === "paper_camera"
                ? "bg-blue-700 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">
              Cách 3 · Vẽ tay trên giấy & chụp
            </div>
            <div className="text-xs text-slate-600">
              Chụp tờ giấy A6 — máy tự nhận ra hình vẽ & tách nền giấy trắng
            </div>
          </div>
        </button>
      </div>

      {/* Main Two-Zone Interactive Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left / Dominant Stage (8 cols) */}
        <div className="space-y-4 lg:col-span-8">
          {/* Paper Camera Mode View */}
          {drawMethod === "paper_camera" ? (
            <PaperCapturePanel
              panelKey={guide.panelKey}
              onInsertPaperImage={handleInsertPaperImage}
              onInsertVectorPaths={handleInsertPaperVector}
            />
          ) : (
            <>
              {/* AutoDraw Top Suggestion Bar (Only shown in Method 2: AutoDraw tại chỗ) */}
              {drawMethod === "autodraw" && (
                <div className="rounded-2xl border border-blue-200 bg-white p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                      <Sparkles className="h-4 w-4 text-blue-600" />
                      {autoDrawLoading ? (
                        <span className="flex items-center gap-1.5 text-blue-700">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Đang nhận diện nét vẽ phác thảo của em...
                        </span>
                      ) : autoDrawSuggestions.length > 0 ? (
                        <span>
                          Máy đoán: <strong className="text-blue-700">{autoDrawLabel}</strong> —
                          chạm 1 hình bên dưới để thay nét phác:
                        </span>
                      ) : (
                        <span>
                          Hãy vẽ phác vài nét xuống khung bên dưới — AutoDraw sẽ tự gợi ý hình đẹp!
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => void triggerAutoDrawRecognition()}
                      disabled={autoDrawLoading}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Nhận diện nét vẽ ngay
                    </button>
                  </div>

                  {autoDrawError && (
                    <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{autoDrawError}</span>
                    </div>
                  )}

                  {/* Horizontal AutoDraw Suggestion Strip */}
                  <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                    {(autoDrawSuggestions.length > 0
                      ? autoDrawSuggestions
                      : quickClassSuggestions
                    ).map((shape) => (
                      <button
                        key={shape.id}
                        type="button"
                        onClick={() => handleSelectAutoDrawSuggestion(shape)}
                        className="group flex shrink-0 flex-col items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 transition-colors hover:border-blue-600 hover:bg-blue-50"
                      >
                        <svg viewBox="0 0 120 120" className="h-12 w-12">
                          {shape.paths.map((d, idx) => (
                            <path
                              key={idx}
                              d={d}
                              fill="none"
                              stroke="#0f172a"
                              strokeWidth="4.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          ))}
                        </svg>
                        <span className="max-w-[88px] truncate text-[11px] font-semibold text-slate-700 group-hover:text-blue-800">
                          {shape.label}
                        </span>
                      </button>
                    ))}
                  </div>
                  {hasAutoDrawSketch && (
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      Khi em chọn hình AutoDraw, ứng dụng tự động ghi chú “AutoDraw gợi ý hình” vào nhãn khai báo AI ở Khung 3.
                    </p>
                  )}
                </div>
              )}

              {/* Canvas Stage */}
              <div className="overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-xs">
                {/* Panel ribbon matching comic output */}
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span style={{ color: guide.accentHex }}>
                      {guide.panelKey} · {guide.classTitle}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="font-medium text-slate-600 truncate max-w-[340px]">
                      {panel.exampleText || "Chưa chọn ví dụ"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleUndo}
                      disabled={historyIdx <= 0}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-35"
                      title="Hoàn tác"
                      aria-label="Hoàn tác"
                    >
                      <Undo2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleRedo}
                      disabled={historyIdx >= history.length - 1}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-35"
                      title="Làm lại"
                      aria-label="Làm lại"
                    >
                      <Redo2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleClearCanvas}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                      title="Xóa trắng khung này"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Xóa khung</span>
                    </button>
                  </div>
                </div>

                {/* Interactive Drawing Surface */}
                <div className="relative aspect-[4/3] w-full bg-white">
                  <canvas
                    ref={canvasRef}
                    width={CANVAS_W}
                    height={CANVAS_H}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className={`drawing-surface h-full w-full ${
                      pendingStamp
                        ? "cursor-default"
                        : drawMethod === "autodraw"
                          ? "cursor-crosshair"
                          : tool === "eraser"
                            ? "cursor-cell"
                            : "cursor-crosshair"
                    }`}
                  />

                  {/* Movable/Resizable Overlay Stamp for AutoDraw, Paper Scan, or Comic Effect Bubble */}
                  {pendingStamp && (
                    <div className="pointer-events-none absolute inset-0">
                      <div
                        onPointerDown={handleStampPointerDown}
                        onPointerMove={handleStampPointerMove}
                        onPointerUp={handleStampPointerUp}
                        style={{
                          left: `${(pendingStamp.x / CANVAS_W) * 100}%`,
                          top: `${(pendingStamp.y / CANVAS_H) * 100}%`,
                          width: `${(pendingStamp.size / CANVAS_W) * 100}%`,
                          height: `${
                            ((pendingStamp.kind === "bubble"
                              ? pendingStamp.size * 0.6
                              : pendingStamp.size) /
                              CANVAS_H) *
                            100
                          }%`,
                        }}
                        className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-xl border-2 border-dashed border-blue-600 bg-blue-50/10 p-1 active:cursor-grabbing"
                      >
                        {pendingStamp.kind === "vector" && pendingStamp.paths ? (
                          <svg viewBox="0 0 120 120" className="h-full w-full">
                            {pendingStamp.paths.map((d, idx) => (
                              <path
                                key={idx}
                                d={d}
                                fill="none"
                                stroke={pendingStamp.color}
                                strokeWidth="4.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            ))}
                          </svg>
                        ) : pendingStamp.kind === "bubble" && pendingStamp.bubbleConfig ? (
                          (() => {
                            const cfg = pendingStamp.bubbleConfig!;
                            const { mainPath, extras } = getBubbleSvgPaths(
                              cfg.style,
                              cfg.tailSide
                            );
                            const displayTxt =
                              cfg.style === "sfx" || cfg.style === "shout"
                                ? cfg.text.toUpperCase()
                                : cfg.text;
                            return (
                              <div className="relative h-full w-full select-none pointer-events-none">
                                <svg
                                  viewBox="0 0 300 180"
                                  className="h-full w-full drop-shadow-xs"
                                >
                                  <path
                                    d={mainPath}
                                    fill={cfg.bgColor}
                                    stroke={cfg.borderColor}
                                    strokeWidth={
                                      cfg.style === "shout" || cfg.style === "sfx" ? 6 : 5
                                    }
                                    strokeLinejoin="round"
                                    strokeLinecap="round"
                                  />
                                  {extras.map((c, idx) => (
                                    <circle
                                      key={idx}
                                      cx={c.cx}
                                      cy={c.cy}
                                      r={c.r}
                                      fill={cfg.bgColor}
                                      stroke={cfg.borderColor}
                                      strokeWidth="4.5"
                                    />
                                  ))}
                                </svg>
                                <div
                                  style={{ color: cfg.textColor }}
                                  className={`absolute inset-0 flex items-center justify-center text-center font-bold leading-tight ${
                                    cfg.style === "speech"
                                      ? "px-6 pb-7 pt-2 text-xs sm:text-sm"
                                      : cfg.style === "thought"
                                        ? "px-7 pb-6 pt-3 text-xs sm:text-sm"
                                        : cfg.style === "sfx"
                                          ? "-rotate-3 px-8 text-sm font-display sm:text-base"
                                          : cfg.style === "shout"
                                            ? "px-9 text-xs font-display sm:text-sm"
                                            : "px-5 text-xs sm:text-sm"
                                  }`}
                                >
                                  <span className="line-clamp-3 break-words">{displayTxt}</span>
                                </div>
                              </div>
                            );
                          })()
                        ) : pendingStamp.imageUrl ? (
                          <img
                            src={pendingStamp.imageUrl}
                            alt={pendingStamp.label}
                            className="h-full w-full object-contain pointer-events-none"
                          />
                        ) : null}

                        <div className="pointer-events-none absolute -top-7 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-md bg-blue-700 px-2 py-0.5 text-[11px] font-semibold text-white whitespace-nowrap">
                          <Move className="h-3 w-3" />
                          Kéo để chọn vị trí
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Stamp Commit Toolbar when placing AutoDraw, Paper Scan, or Effect Bubble */}
                {pendingStamp && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-blue-200 bg-blue-50 px-4 py-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-semibold text-blue-900">
                        Đang đặt: {pendingStamp.label}
                      </span>
                      <label className="flex items-center gap-2 text-xs text-slate-700">
                        <span>Kích cỡ ({pendingStamp.size}px)</span>
                        <input
                          type="range"
                          min={pendingStamp.kind === "bubble" ? 160 : 110}
                          max={pendingStamp.kind === "bubble" ? 520 : 480}
                          value={pendingStamp.size}
                          onChange={(e) =>
                            setPendingStamp((prev) =>
                              prev ? { ...prev, size: Number(e.target.value) } : null
                            )
                          }
                          className="w-28 accent-blue-700"
                        />
                      </label>

                      {pendingStamp.kind === "bubble" &&
                        pendingStamp.bubbleConfig &&
                        (pendingStamp.bubbleConfig.style === "speech" ||
                          pendingStamp.bubbleConfig.style === "thought") && (
                          <button
                            type="button"
                            onClick={() => {
                              const nextSide =
                                pendingStamp.bubbleConfig!.tailSide === "left"
                                  ? "right"
                                  : "left";
                              setBubbleTailSide(nextSide);
                              setPendingStamp((prev) =>
                                prev && prev.bubbleConfig
                                  ? {
                                      ...prev,
                                      bubbleConfig: {
                                        ...prev.bubbleConfig,
                                        tailSide: nextSide,
                                      },
                                    }
                                  : prev
                              );
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-blue-300 bg-white px-2.5 py-1 text-xs font-semibold text-blue-800 hover:bg-blue-100 whitespace-nowrap"
                          >
                            <FlipHorizontal2 className="h-3.5 w-3.5" />
                            Đổi đuôi ({pendingStamp.bubbleConfig.tailSide === "left" ? "Trái" : "Phải"})
                          </button>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={cancelPendingStamp}
                        className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={() => void commitPendingStamp()}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                      >
                        <Check className="h-4 w-4" />
                        Đặt cố định vào tranh
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right Side Control & Script Reminder Deck (4 cols) */}
        <aside className="space-y-4 lg:col-span-4">
          {/* Drawing Tools Palette (Shown for Tự vẽ and AutoDraw) */}
          {drawMethod !== "paper_camera" && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
              {drawMethod === "freehand" && (
                <div>
                  <div className="mb-2 text-xs font-semibold text-slate-700">Công cụ vẽ</div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(
                      [
                        { id: "pen", label: "Bút", icon: Pencil },
                        { id: "eraser", label: "Tẩy", icon: Eraser },
                        { id: "line", label: "Nét thẳng", icon: Minus },
                        { id: "rect", label: "Vuông", icon: Square },
                        { id: "circle", label: "Tròn", icon: Circle },
                      ] as const
                    ).map((item) => {
                      const Icon = item.icon;
                      const active = tool === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setTool(item.id)}
                          className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border text-[11px] font-semibold transition-colors ${
                            active
                              ? "border-blue-700 bg-blue-700 text-white"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Stroke Color Swatches */}
              <div>
                <div className="mb-2 text-xs font-semibold text-slate-700">Màu nét vẽ</div>
                <div className="grid grid-cols-6 gap-2">
                  {STROKE_COLORS.map((hex) => {
                    const active = strokeColor === hex;
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => {
                          setStrokeColor(hex);
                          if (pendingStamp && pendingStamp.kind === "vector") {
                            setPendingStamp({ ...pendingStamp, color: hex });
                          }
                        }}
                        style={{ backgroundColor: hex }}
                        className={`h-9 w-full rounded-xl transition-transform ${
                          active
                            ? "scale-105 ring-2 ring-blue-700 ring-offset-2"
                            : "border border-slate-200 hover:scale-105"
                        }`}
                        aria-label={`Chọn màu ${hex}`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Brush Size */}
              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Độ dày nét bút</span>
                  <span className="font-mono text-slate-500 tabular-nums">{brushSize}px</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {BRUSH_SIZES.map((b) => (
                    <button
                      key={b.size}
                      type="button"
                      onClick={() => setBrushSize(b.size)}
                      className={`min-h-[40px] rounded-xl border text-xs font-semibold transition-colors ${
                        brushSize === b.size
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Canvas Background Color */}
              <div>
                <div className="mb-2 text-xs font-semibold text-slate-700">Màu nền khung</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {CANVAS_BACKGROUNDS.map((bg) => (
                    <button
                      key={bg.color}
                      type="button"
                      onClick={() => handleChangeBackground(bg.color)}
                      style={{ backgroundColor: bg.color }}
                      className={`min-h-[36px] rounded-xl border text-[10px] font-medium text-slate-700 ${
                        panel.canvasBackgroundColor === bg.color
                          ? "border-blue-700 ring-2 ring-blue-700/30"
                          : "border-slate-300"
                      }`}
                      title={bg.label}
                    >
                      {bg.label.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Comic Effect Speech Bubbles & SFX Designer */}
              <div className="space-y-3 border-t border-slate-100 pt-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                    <MessageCircle className="h-4 w-4 text-blue-700" />
                    <span>Hộp thoại & hiệu ứng truyện tranh</span>
                  </div>
                  {panel.dialogue.trim() && (
                    <button
                      type="button"
                      onClick={() => handlePlaceEffectBubble(panel.dialogue.trim())}
                      className="text-[11px] font-semibold text-blue-700 hover:underline whitespace-nowrap"
                    >
                      Dùng lời thoại HĐ2
                    </button>
                  )}
                </div>

                {/* 6 Effect Bubble Visual Thumbnails */}
                <div className="grid grid-cols-3 gap-1.5">
                  {BUBBLE_STYLE_OPTIONS.map((opt) => {
                    const active = bubbleStyle === opt.id;
                    const { mainPath, extras } = getBubbleSvgPaths(opt.id, "left");
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectBubbleStyle(opt.id)}
                        className={`flex flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-2 text-center transition-colors ${
                          active
                            ? "border-blue-700 bg-blue-50 text-blue-900 ring-1 ring-blue-700"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <svg viewBox="0 0 300 180" className="h-8 w-12">
                          <path
                            d={mainPath}
                            fill={opt.defaultBg}
                            stroke={opt.defaultBorder}
                            strokeWidth="12"
                            strokeLinejoin="round"
                          />
                          {extras.map((c, idx) => (
                            <circle
                              key={idx}
                              cx={c.cx}
                              cy={c.cy}
                              r={c.r}
                              fill={opt.defaultBg}
                              stroke={opt.defaultBorder}
                              strokeWidth="10"
                            />
                          ))}
                        </svg>
                        <span className="line-clamp-1 text-[10px] font-semibold">
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Bubble Color Presets */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                    Màu hộp:
                  </span>
                  {BUBBLE_FILL_PRESETS.map((preset) => {
                    const active =
                      bubbleBgColor === preset.bg && bubbleBorderColor === preset.border;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setBubbleBgColor(preset.bg);
                          setBubbleTextColor(preset.text);
                          setBubbleBorderColor(preset.border);
                          if (
                            pendingStamp &&
                            pendingStamp.kind === "bubble" &&
                            pendingStamp.bubbleConfig
                          ) {
                            setPendingStamp({
                              ...pendingStamp,
                              bubbleConfig: {
                                ...pendingStamp.bubbleConfig,
                                bgColor: preset.bg,
                                textColor: preset.text,
                                borderColor: preset.border,
                              },
                            });
                          }
                        }}
                        style={{
                          backgroundColor: preset.bg,
                          borderColor: preset.border,
                        }}
                        title={preset.label}
                        aria-label={`Chọn màu hộp thoại ${preset.label}`}
                        className={`h-6 w-6 rounded-lg border-2 transition-transform ${
                          active ? "scale-110 ring-2 ring-blue-700 ring-offset-1" : "hover:scale-105"
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Bubble Text Input + Place Button */}
                <div className="flex gap-2">
                  <input
                    id="canvas-bubble-text"
                    type="text"
                    value={bubbleText}
                    onChange={(e) => {
                      const val = e.target.value;
                      setBubbleText(val);
                      if (
                        pendingStamp &&
                        pendingStamp.kind === "bubble" &&
                        pendingStamp.bubbleConfig &&
                        val.trim()
                      ) {
                        setPendingStamp({
                          ...pendingStamp,
                          bubbleConfig: {
                            ...pendingStamp.bubbleConfig,
                            text: val.trim(),
                          },
                        });
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handlePlaceEffectBubble();
                    }}
                    placeholder="Nhập chữ trong hộp thoại hiệu ứng..."
                    className="min-h-[40px] flex-1 rounded-xl border border-slate-300 px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handlePlaceEffectBubble()}
                    disabled={!bubbleText.trim()}
                    className="min-h-[40px] rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    Đưa lên tranh
                  </button>
                </div>

                {/* Quick Comic Sound / Action FX Presets */}
                <div className="space-y-1">
                  <div className="text-[11px] font-medium text-slate-500">
                    Chạm nhanh hiệu ứng hay dùng:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_FX_TEXTS.map((fx) => (
                      <button
                        key={fx}
                        type="button"
                        onClick={() => handlePlaceEffectBubble(fx)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-blue-600 hover:bg-blue-50 hover:text-blue-800"
                      >
                        {fx}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Script Card Reminder for Current Panel */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-semibold" style={{ color: guide.accentHex }}>
              Kịch bản đã viết cho {guide.panelKey} · {guide.classTitle}
            </div>
            <div className="space-y-1.5 text-xs text-slate-700">
              <div>
                <span className="font-semibold text-slate-900">Nhân vật:</span>{" "}
                {project.mainCharacter || "Mana"}
              </div>
              <div>
                <span className="font-semibold text-slate-900">Ví dụ:</span>{" "}
                {panel.exampleText || "(Chưa chọn ví dụ ở Hoạt động 2)"}
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-800">
                <span className="font-semibold text-slate-900">Lời thoại:</span>{" "}
                {panel.dialogue.trim()
                  ? `“${panel.dialogue.trim()}”`
                  : "(Chưa viết lời thoại — em có thể bổ sung ở bước Kịch bản)"}
              </div>
            </div>

            {/* AI Source Log for this panel */}
            <div className="border-t border-slate-100 pt-2.5 text-xs text-slate-600">
              <div className="font-semibold text-slate-800">Ghi nhận nguồn hình ({guide.panelKey}):</div>
              {panel.autoDrawNotes.length === 0 && panel.paperScanNotes.length === 0 ? (
                <p className="mt-0.5 text-slate-500">
                  Nhóm tự vẽ hoàn toàn (chưa dùng AutoDraw gợi ý hình).
                </p>
              ) : (
                <ul className="mt-1 space-y-0.5 text-slate-700">
                  {panel.autoDrawNotes.length > 0 && (
                    <li>· AutoDraw gợi ý hình: {panel.autoDrawNotes.join(", ")}</li>
                  )}
                  {panel.paperScanNotes.length > 0 && (
                    <li>· Nhận diện tranh vẽ tay: {panel.paperScanNotes.join(", ")}</li>
                  )}
                </ul>
              )}
            </div>
          </div>

          {/* Step Navigation: Next Panel or Go to Comic Frame Composer */}
          <div className="flex flex-col gap-2">
            {activePanel < 2 ? (
              <button
                type="button"
                onClick={() => onSelectPanel((activePanel + 1) as PanelIndex)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Vẽ tiếp Khung {activePanel + 2} ({CLASS_GUIDES[activePanel + 1].classTitle})
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoToComposer}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
              >
                Chọn khung & ghép 3 khung thành 1 ảnh
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            {activePanel < 2 && (
              <button
                type="button"
                onClick={onGoToComposer}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                Xem trước & chọn bố cục 3 khung trong 1 ảnh
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
