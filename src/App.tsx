import { CheckCircle2, Download, Loader2, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { ComicComposer } from "./components/ComicComposer";
import { DrawingStudio } from "./components/DrawingStudio";
import { SampleStoryModal } from "./components/SampleStoryModal";
import { ScriptActivity } from "./components/ScriptActivity";
import { createInitialProject } from "./data/lessonData";
import type { PanelIndex, StoryProject } from "./types";
import { exportComicToDataUrl } from "./utils/comicRenderer";

type AppStage = "script" | "draw" | "compose";

const STORAGE_KEY = "xuong_truyen_ai_project_v1";

function loadSavedProject(): StoryProject {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProject();
    const parsed = JSON.parse(raw) as Partial<StoryProject>;
    const initial = createInitialProject();
    if (!parsed || !Array.isArray(parsed.panels) || parsed.panels.length !== 3) {
      return initial;
    }
    return {
      ...initial,
      ...parsed,
      panels: [
        { ...initial.panels[0], ...parsed.panels[0] },
        { ...initial.panels[1], ...parsed.panels[1] },
        { ...initial.panels[2], ...parsed.panels[2] },
      ],
      peerReview: { ...initial.peerReview, ...(parsed.peerReview ?? {}) },
    };
  } catch {
    return createInitialProject();
  }
}

export default function App() {
  const [project, setProject] = useState<StoryProject>(() => loadSavedProject());
  const [stage, setStage] = useState<AppStage>("script");
  const [activePanel, setActivePanel] = useState<PanelIndex>(0);
  const [sampleOpen, setSampleOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [headerExporting, setHeaderExporting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch {
      // Ignore quota errors if very large images are stored
    }
  }, [project]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3600);
  };

  const handleHeaderDownload = async () => {
    setHeaderExporting(true);
    try {
      const dataUrl = await exportComicToDataUrl(project);
      const filename = `Truyen_May${project.tabletNumber}.png`;
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Đã lưu bức ảnh truyện 3 khung (${filename})`);
    } catch {
      showToast("Không thể xuất ảnh lúc này. Em hãy thử lại nhé.");
    } finally {
      setHeaderExporting(false);
    }
  };

  const handleResetProject = () => {
    const fresh = createInitialProject();
    fresh.tabletNumber = project.tabletNumber;
    setProject(fresh);
    setActivePanel(0);
    setStage("script");
    setConfirmReset(false);
    showToast("Đã làm mới truyện tranh cho cặp tiếp theo.");
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setStage("script")}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Xưởng Truyện AI
          </button>

          {/* Zone 2: 4 Clean Single-Line Navigation Links */}
          <nav
            aria-label="Các bước làm truyện"
            className="flex items-center gap-5 overflow-x-auto text-sm font-medium text-slate-600 sm:gap-7"
          >
            <button
              type="button"
              onClick={() => setStage("script")}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                stage === "script"
                  ? "border-blue-700 font-semibold text-slate-900"
                  : "border-transparent hover:text-slate-900"
              }`}
            >
              1. Kịch bản
            </button>
            <button
              type="button"
              onClick={() => setStage("draw")}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                stage === "draw"
                  ? "border-blue-700 font-semibold text-slate-900"
                  : "border-transparent hover:text-slate-900"
              }`}
            >
              2. Vẽ 3 khung
            </button>
            <button
              type="button"
              onClick={() => setStage("compose")}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                stage === "compose"
                  ? "border-blue-700 font-semibold text-slate-900"
                  : "border-transparent hover:text-slate-900"
              }`}
            >
              3. Khung truyện
            </button>
            <button
              type="button"
              onClick={() => setSampleOpen(true)}
              className="border-b-2 border-transparent py-1 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Truyện mẫu
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA Button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => void handleHeaderDownload()}
              disabled={headerExporting}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {headerExporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span>Tải ảnh 3 khung</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1">
        {stage === "script" && (
          <ScriptActivity
            project={project}
            onUpdateProject={setProject}
            onGoToDrawing={(panelIdx) => {
              setActivePanel(panelIdx);
              setStage("draw");
            }}
            onOpenSample={() => setSampleOpen(true)}
          />
        )}

        {stage === "draw" && (
          <DrawingStudio
            project={project}
            activePanel={activePanel}
            onSelectPanel={setActivePanel}
            onUpdateProject={setProject}
            onGoToComposer={() => setStage("compose")}
          />
        )}

        {stage === "compose" && (
          <ComicComposer
            project={project}
            onUpdateProject={setProject}
            onEditPanelDrawing={(panelIdx) => {
              setActivePanel(panelIdx);
              setStage("draw");
            }}
            onNotify={showToast}
          />
        )}
      </main>

      {/* Clean Quiet Footer with Lesson Takeaway & Safe Reset Control */}
      <footer className="mt-10 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-3 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>
            “Có đáp án – tự khám phá – thử và rút kinh nghiệm: máy học theo cách con người thiết kế.”
          </p>

          <div className="flex items-center gap-3">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-red-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Làm mới truyện cho nhóm khác
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="font-medium text-red-700">Xóa truyện hiện tại?</span>
                <button
                  type="button"
                  onClick={handleResetProject}
                  className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Xóa làm mới
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Hủy
                </button>
              </div>
            )}
          </div>
        </div>
      </footer>

      {/* Sample Story Modal */}
      <SampleStoryModal open={sampleOpen} onClose={() => setSampleOpen(false)} />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
