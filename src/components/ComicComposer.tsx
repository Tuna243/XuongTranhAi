import {
  Check,
  Download,
  Edit3,
  Image as ImageIcon,
  Layers,
  Loader2,
  MessageSquare,
  Star,
} from "lucide-react";
import { useState } from "react";
import {
  buildAiDisclosureText,
  CLASS_GUIDES,
  COMIC_FRAME_STYLES,
  COMIC_LAYOUT_OPTIONS,
} from "../data/lessonData";
import type { ComicLayoutId, PanelIndex, StoryProject } from "../types";
import {
  exportComicToDataUrl,
  exportSinglePanelForScratch,
} from "../utils/comicRenderer";

interface ComicComposerProps {
  project: StoryProject;
  onUpdateProject: (updater: (prev: StoryProject) => StoryProject) => void;
  onEditPanelDrawing: (panelIdx: PanelIndex) => void;
  onNotify: (message: string) => void;
}

function LayoutThumbnail({ id, active }: { id: ComicLayoutId; active: boolean }) {
  const stroke = active ? "#1d4ed8" : "#475569";
  const fill = active ? "#dbeafe" : "#f1f5f9";
  return (
    <svg viewBox="0 0 84 56" className="h-12 w-16 shrink-0 rounded-md border border-slate-200 bg-white p-1">
      {id === "horizontal_3" && (
        <>
          <rect x="2" y="6" width="24" height="44" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x="30" y="6" width="24" height="44" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x="58" y="6" width="24" height="44" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
        </>
      )}
      {id === "top_wide_2_bottom" && (
        <>
          <rect x="4" y="3" width="76" height="23" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x="4" y="30" width="36" height="23" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x="44" y="30" width="36" height="23" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
        </>
      )}
      {id === "two_top_wide_bottom" && (
        <>
          <rect x="4" y="3" width="36" height="23" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x="44" y="3" width="36" height="23" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x="4" y="30" width="76" height="23" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
        </>
      )}
      {id === "left_tall_2_right" && (
        <>
          <rect x="4" y="4" width="34" height="48" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x="42" y="4" width="38" height="22" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x="42" y="30" width="38" height="22" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
        </>
      )}
      {id === "vertical_3" && (
        <>
          <rect x="18" y="2" width="48" height="15" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x="18" y="20" width="48" height="15" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
          <rect x="18" y="38" width="48" height="15" rx="2" fill={fill} stroke={stroke} strokeWidth="2" />
        </>
      )}
    </svg>
  );
}

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function ComicComposer({
  project,
  onUpdateProject,
  onEditPanelDrawing,
  onNotify,
}: ComicComposerProps) {
  const [exportingFull, setExportingFull] = useState(false);
  const [exportingSingle, setExportingSingle] = useState(false);

  const disclosureText = buildAiDisclosureText(project);

  const handleDownloadFullComic = async () => {
    setExportingFull(true);
    try {
      const dataUrl = await exportComicToDataUrl(project);
      const filename = `Truyen_May${project.tabletNumber}.png`;
      triggerDownload(dataUrl, filename);
      onNotify(`Đã tải xong bức ảnh truyện 3 khung (${filename})`);
    } catch {
      onNotify("Không thể xuất ảnh truyện lúc này. Em hãy thử lại nhé.");
    } finally {
      setExportingFull(false);
    }
  };

  const handleDownloadScratchPanels = async () => {
    setExportingSingle(true);
    try {
      for (const idx of [0, 1, 2] as const) {
        const dataUrl = await exportSinglePanelForScratch(project, idx);
        const key = project.panels[idx].panelKey;
        triggerDownload(dataUrl, `${key}_Truyen_May${project.tabletNumber}.png`);
      }
      onNotify("Đã tải đủ 3 ảnh phông nền K1, K2, K3 sẵn sàng cho Scratch!");
    } catch {
      onNotify("Có lỗi khi xuất 3 ảnh lẻ K1, K2, K3.");
    } finally {
      setExportingSingle(false);
    }
  };

  // Grid layout classes for live preview matching the 5 exported layouts
  const getGridLayoutClasses = () => {
    switch (project.layoutId) {
      case "horizontal_3":
        return {
          container: "grid grid-cols-1 gap-4 md:grid-cols-3",
          panelClasses: ["min-h-[320px]", "min-h-[320px]", "min-h-[320px]"],
        };
      case "vertical_3":
        return {
          container: "mx-auto grid max-w-[540px] grid-cols-1 gap-4",
          panelClasses: ["min-h-[300px]", "min-h-[300px]", "min-h-[320px]"],
        };
      case "top_wide_2_bottom":
        return {
          container: "grid grid-cols-1 gap-4 md:grid-cols-2",
          panelClasses: ["md:col-span-2 min-h-[310px]", "min-h-[290px]", "min-h-[290px]"],
        };
      case "two_top_wide_bottom":
        return {
          container: "grid grid-cols-1 gap-4 md:grid-cols-2",
          panelClasses: ["min-h-[290px]", "min-h-[290px]", "md:col-span-2 min-h-[310px]"],
        };
      case "left_tall_2_right":
        return {
          container: "grid grid-cols-1 gap-4 md:grid-cols-12 md:grid-rows-2",
          panelClasses: [
            "md:col-span-5 md:row-span-2 min-h-[340px]",
            "md:col-span-7 min-h-[240px]",
            "md:col-span-7 min-h-[260px]",
          ],
        };
    }
  };

  const layoutGrid = getGridLayoutClasses();

  const frameWrapperClass =
    project.frameStyle === "classic_ink"
      ? "rounded-lg border-[3px] border-slate-900 bg-white"
      : project.frameStyle === "studio_clean"
        ? "rounded-2xl border-2 bg-white shadow-xs"
        : "rounded-xl border-2 border-slate-700 bg-white";

  const sheetBgClass =
    project.frameStyle === "notebook_paper"
      ? "bg-slate-50 [background-image:linear-gradient(to_right,rgba(148,163,184,0.14)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.14)_1px,transparent_1px)] [background-size:28px_28px]"
      : project.frameStyle === "studio_clean"
        ? "bg-slate-100"
        : "bg-white";

  const starCount =
    Number(project.peerReview.criterionMethod) +
    Number(project.peerReview.criterionExample) +
    Number(project.peerReview.criterionDialogue);

  return (
    <div className="mx-auto max-w-[1360px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header & Export Actions */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>Thiết kế khung truyện</span>
            <span aria-hidden="true">·</span>
            <span>Ghép 3 khung trong 1 bức ảnh</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-700">Truyen_May{project.tabletNumber}.png</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Chọn khung truyện & xuất 1 bức ảnh hoàn chỉnh
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleDownloadScratchPanels()}
            disabled={exportingSingle}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
          >
            {exportingSingle ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Layers className="h-4 w-4 text-slate-600" />
            )}
            Tải rời 3 ảnh K1, K2, K3 (cho Scratch)
          </button>

          <button
            type="button"
            onClick={() => void handleDownloadFullComic()}
            disabled={exportingFull}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
          >
            {exportingFull ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Tải 1 ảnh truyện 3 khung
          </button>
        </div>
      </div>

      {/* Two-Zone Layout: Left Controls (4 cols) + Right Live 3-Panel Single Image Sheet (8 cols) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Control Column */}
        <div className="space-y-5 xl:col-span-4">
          {/* 5 Comic Frame Layouts */}
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-sm font-bold text-slate-900">
              1. Chọn kiểu khung 3 ô trong 1 bức ảnh
            </div>
            <div className="space-y-2">
              {COMIC_LAYOUT_OPTIONS.map((opt) => {
                const active = project.layoutId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdateProject((prev) => ({ ...prev, layoutId: opt.id }))
                    }
                    className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-all ${
                      active
                        ? "border-blue-700 bg-blue-50/70 ring-1 ring-blue-700"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <LayoutThumbnail id={opt.id} active={active} />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-900">{opt.name}</div>
                      <div className="text-[11px] text-slate-600">{opt.subtitle}</div>
                      <div className="mt-0.5 text-[11px] font-medium text-slate-400">
                        {opt.aspectLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Frame Visual Style & Speech Bubble Controls */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-sm font-bold text-slate-900">
              2. Phong cách viền khung & bong bóng thoại
            </div>
            <div className="space-y-2">
              {COMIC_FRAME_STYLES.map((st) => {
                const active = project.frameStyle === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() =>
                      onUpdateProject((prev) => ({ ...prev, frameStyle: st.id }))
                    }
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      active
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{st.name}</div>
                      <div
                        className={`text-[11px] ${active ? "text-slate-300" : "text-slate-500"}`}
                      >
                        {st.description}
                      </div>
                    </div>
                    {active && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-3">
              <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-semibold text-slate-800">
                <span className="flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4 text-blue-600" />
                  Hiện bong bóng lời thoại trên ảnh
                </span>
                <input
                  type="checkbox"
                  checked={project.showDialogueBubbles}
                  onChange={(e) =>
                    onUpdateProject((prev) => ({
                      ...prev,
                      showDialogueBubbles: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
              </label>

              {project.showDialogueBubbles && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-medium text-slate-500">
                    Vị trí bong bóng lời thoại từng khung:
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {project.panels.map((p, idx) => {
                      const pIdx = idx as PanelIndex;
                      return (
                        <button
                          key={p.panelKey}
                          type="button"
                          onClick={() =>
                            onUpdateProject((prev) => {
                              const next = [...prev.panels] as StoryProject["panels"];
                              next[pIdx] = {
                                ...next[pIdx],
                                bubblePosition:
                                  next[pIdx].bubblePosition === "bottom" ? "top" : "bottom",
                              };
                              return { ...prev, panels: next };
                            })
                          }
                          className="min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          {p.panelKey}: {p.bubblePosition === "bottom" ? "Ở dưới" : "Ở trên"}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Self-Check / Peer Review Card (3 Criteria from Lesson Plan) */}
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-slate-900">
                Kiểm tra & góp ý theo 3 tiêu chí
              </div>
              <span className="font-mono text-xs font-bold tabular-nums text-amber-600">
                {starCount}/3 sao
              </span>
            </div>

            <div className="space-y-2">
              {(
                [
                  {
                    key: "criterionMethod",
                    label: "Đủ 3 khung, mỗi khung đúng 1 cách học của máy",
                  },
                  {
                    key: "criterionExample",
                    label: "Mỗi khung có ví dụ đời sống rõ ràng",
                  },
                  {
                    key: "criterionDialogue",
                    label: "Lời thoại ngắn (≤ 20 chữ), do nhóm tự viết",
                  },
                ] as const
              ).map((item) => {
                const checked = project.peerReview[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      onUpdateProject((prev) => ({
                        ...prev,
                        peerReview: {
                          ...prev.peerReview,
                          [item.key]: !prev.peerReview[item.key],
                        },
                      }))
                    }
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      checked
                        ? "border-amber-300 bg-amber-50 text-amber-950"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Star
                      className={`h-4 w-4 shrink-0 ${
                        checked ? "fill-amber-500 text-amber-500" : "text-slate-400"
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1">
              <input
                type="text"
                value={project.peerReview.praise}
                onChange={(e) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    peerReview: { ...prev.peerReview, praise: e.target.value },
                  }))
                }
                placeholder="1 câu khen cho cặp bạn..."
                className="min-h-[38px] w-full rounded-xl border border-slate-300 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              <input
                type="text"
                value={project.peerReview.suggestion}
                onChange={(e) =>
                  onUpdateProject((prev) => ({
                    ...prev,
                    peerReview: { ...prev.peerReview, suggestion: e.target.value },
                  }))
                }
                placeholder="1 câu góp ý để truyện hay hơn..."
                className="min-h-[38px] w-full rounded-xl border border-slate-300 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </section>
        </div>

        {/* Right Live 3-Panel Single-Image Comic Sheet Preview (8 cols) */}
        <div className="xl:col-span-8">
          <div
            className={`rounded-2xl border border-slate-300 p-5 shadow-sm sm:p-6 ${sheetBgClass}`}
          >
            {/* Comic Title Header (inside the 1-image composition) */}
            <div className="mb-5 border-b border-slate-200 pb-4">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {project.storyTitle.trim() || "Ba lớp học của máy"}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                <span>Nhóm Máy {project.tabletNumber}</span>
                <span aria-hidden="true">·</span>
                <span>Nhân vật chính: {project.mainCharacter.trim() || "Mana"}</span>
                <span aria-hidden="true">·</span>
                <span>Giáo dục AI Lớp 7</span>
              </div>
            </div>

            {/* 3 Comic Panels Arranged According to Selected Layout */}
            <div className={layoutGrid.container}>
              {project.panels.map((panel, idx) => {
                const pIdx = idx as PanelIndex;
                const guide = CLASS_GUIDES[pIdx];
                return (
                  <div
                    key={panel.panelKey}
                    style={
                      project.frameStyle === "studio_clean"
                        ? { borderColor: guide.accentHex }
                        : undefined
                    }
                    className={`group relative flex flex-col overflow-hidden ${frameWrapperClass} ${layoutGrid.panelClasses[pIdx]}`}
                  >
                    {/* Top Class Strip */}
                    <div
                      className="border-t-4 border-b border-slate-200 bg-white/95 px-3 py-2"
                      style={{ borderTopColor: guide.accentHex }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-xs font-bold truncate"
                          style={{ color: guide.accentHex }}
                        >
                          {panel.panelKey} · {panel.classTitle}
                          {project.showScientificNames ? ` (${panel.scientificName})` : ""}
                        </span>
                        <button
                          type="button"
                          onClick={() => onEditPanelDrawing(pIdx)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 transition-colors hover:border-blue-600 hover:bg-blue-50 hover:text-blue-700 whitespace-nowrap"
                        >
                          <Edit3 className="h-3 w-3" />
                          Sửa tranh
                        </button>
                      </div>
                    </div>

                    {/* Panel Canvas Artwork Area */}
                    <div
                      className="relative flex flex-1 items-center justify-center overflow-hidden p-2"
                      style={{ backgroundColor: panel.canvasBackgroundColor || "#ffffff" }}
                    >
                      {panel.artworkDataUrl ? (
                        <img
                          src={panel.artworkDataUrl}
                          alt={`Tranh vẽ ${panel.panelKey} - ${panel.classTitle}`}
                          className="max-h-[300px] w-full object-contain"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => onEditPanelDrawing(pIdx)}
                          className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 px-5 py-8 text-center text-slate-500 transition-colors hover:border-blue-600 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <ImageIcon className="h-7 w-7" />
                          <span className="text-xs font-semibold">
                            Chưa vẽ {panel.panelKey} — chạm để vẽ ngay
                          </span>
                        </button>
                      )}

                      {/* Dialogue Bubble Overlay */}
                      {project.showDialogueBubbles && panel.dialogue.trim() && (
                        <div
                          className={`absolute left-3 right-3 rounded-2xl border-2 border-slate-900 bg-white/95 px-3.5 py-2 text-xs font-semibold leading-snug text-slate-900 shadow-xs ${
                            panel.bubblePosition === "top" ? "top-3" : "bottom-3"
                          }`}
                        >
                          “{panel.dialogue.trim()}”
                        </div>
                      )}
                    </div>

                    {/* Mandatory AI Disclosure Bar in Khung 3 (K3) */}
                    {pIdx === 2 && (
                      <div className="border-t border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold leading-snug text-amber-900">
                        {disclosureText}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
