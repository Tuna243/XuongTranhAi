import { ArrowRight, BookOpen, Check, Clock, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import {
  CHARACTER_SUGGESTIONS,
  CLASS_GUIDES,
  countVietnameseWords,
  TABLET_NUMBERS,
} from "../data/lessonData";
import type { PanelIndex, StoryProject } from "../types";

interface ScriptActivityProps {
  project: StoryProject;
  onUpdateProject: (updater: (prev: StoryProject) => StoryProject) => void;
  onGoToDrawing: (panelIdx: PanelIndex) => void;
  onOpenSample: () => void;
}

export function ScriptActivity({
  project,
  onUpdateProject,
  onGoToDrawing,
  onOpenSample,
}: ScriptActivityProps) {
  // Optional 4-minute classroom countdown timer for Activity 2
  const [secondsLeft, setSecondsLeft] = useState(240);
  const [timerRunning, setTimerRunning] = useState(false);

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

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const completedDialogues = project.panels.filter(
    (p) => p.dialogue.trim().length > 0 && countVietnameseWords(p.dialogue) <= 20
  ).length;

  return (
    <div className="mx-auto max-w-[1280px] space-y-8 px-4 py-6 sm:px-6 lg:px-8">
      {/* Activity Header Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span>Tiết 10 · Hoạt động 2</span>
            <span aria-hidden="true">·</span>
            <span>Thẻ kịch bản 3 khung</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Đã viết lời thoại {completedDialogues}/3 khung</span>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Viết kịch bản truyện “Ba lớp học của máy”
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Chọn nhân vật chính, chọn một ví dụ đời sống cho mỗi lớp học và tự viết lời thoại ngắn
            không quá 20 chữ mỗi khung. Không dùng chatbot để viết hộ nhóm.
          </p>
        </div>

        {/* Classroom Timer + Sample Reference */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
            <Clock className="h-4 w-4 text-slate-500" />
            <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">
              {formatTimer(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((v) => !v)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 transition-colors hover:bg-slate-200"
              aria-label={timerRunning ? "Tạm dừng đồng hồ" : "Bắt đầu đếm giờ 4 phút"}
              title={timerRunning ? "Tạm dừng" : "Chạy đồng hồ 4 phút"}
            >
              {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(240);
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
              aria-label="Đặt lại 4 phút"
              title="Đặt lại 4 phút"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenSample}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4 text-blue-600" />
            Xem truyện mẫu của Mana
          </button>
        </div>
      </div>

      {/* Group Identity Row (Tablet Number, Story Title, Main Character) */}
      <section className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-12">
        <div className="sm:col-span-3 lg:col-span-2">
          <label
            htmlFor="tablet-number"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Số máy của cặp
          </label>
          <select
            id="tablet-number"
            value={project.tabletNumber}
            onChange={(e) =>
              onUpdateProject((prev) => ({ ...prev, tabletNumber: e.target.value }))
            }
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            {TABLET_NUMBERS.map((num) => (
              <option key={num} value={num}>
                Máy {num}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-5 lg:col-span-5">
          <label
            htmlFor="story-title"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Tên truyện của nhóm
          </label>
          <input
            id="story-title"
            type="text"
            value={project.storyTitle}
            onChange={(e) =>
              onUpdateProject((prev) => ({ ...prev, storyTitle: e.target.value }))
            }
            placeholder="Ví dụ: Hành trình 3 lớp học của Robot Mini"
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>

        <div className="sm:col-span-4 lg:col-span-5">
          <label
            htmlFor="main-character"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Nhân vật chính (chọn gợi ý hoặc tự đặt)
          </label>
          <input
            id="main-character"
            type="text"
            value={project.mainCharacter}
            onChange={(e) =>
              onUpdateProject((prev) => ({ ...prev, mainCharacter: e.target.value }))
            }
            placeholder="Mana, chú robot, chú mèo..."
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {CHARACTER_SUGGESTIONS.map((charName) => {
              const active = project.mainCharacter === charName;
              return (
                <button
                  key={charName}
                  type="button"
                  onClick={() =>
                    onUpdateProject((prev) => ({ ...prev, mainCharacter: charName }))
                  }
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  {charName}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:col-span-12">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={project.showScientificNames}
              onChange={(e) =>
                onUpdateProject((prev) => ({
                  ...prev,
                  showScientificNames: e.target.checked,
                }))
              }
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>
              Hiển thị thêm tên khoa học trên khung truyện (Học có giám sát · Học không giám sát ·
              Học tăng cường)
            </span>
          </label>
          <span className="text-xs text-slate-500">
            Tên tệp khi lưu: <strong className="font-mono text-slate-800">Truyen_May{project.tabletNumber}.png</strong>
          </span>
        </div>
      </section>

      {/* 3 Script Panels Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {CLASS_GUIDES.map((guide, index) => {
          const panelIdx = index as PanelIndex;
          const panel = project.panels[panelIdx];
          const wordCount = countVietnameseWords(panel.dialogue);
          const isOverLimit = wordCount > 20;

          return (
            <article
              key={guide.panelKey}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="space-y-4">
                {/* Panel Header */}
                <div className="space-y-1 border-b border-slate-100 pb-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span style={{ color: guide.accentHex }}>
                      Khung {index + 1} · {guide.classTitle}
                    </span>
                    <span className="text-slate-400">{guide.scientificName}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">{guide.shortPrompt}</p>
                </div>

                {/* Example Selection Box */}
                <div className="space-y-2">
                  <label
                    htmlFor={`example-${guide.panelKey}`}
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Ví dụ đời sống (chọn gợi ý hoặc tự nghĩ)
                  </label>
                  <div className="flex flex-col gap-1.5">
                    {guide.exampleSuggestions.map((example) => {
                      const selected = panel.exampleText === example;
                      return (
                        <button
                          key={example}
                          type="button"
                          onClick={() =>
                            onUpdateProject((prev) => {
                              const nextPanels = [...prev.panels] as StoryProject["panels"];
                              nextPanels[panelIdx] = {
                                ...nextPanels[panelIdx],
                                exampleText: example,
                              };
                              return { ...prev, panels: nextPanels };
                            })
                          }
                          className={`flex min-h-[40px] items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                            selected
                              ? "border-slate-900 bg-slate-900 text-white"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                          }`}
                        >
                          <span>{example}</span>
                          {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    id={`example-${guide.panelKey}`}
                    type="text"
                    value={panel.exampleText}
                    onChange={(e) =>
                      onUpdateProject((prev) => {
                        const nextPanels = [...prev.panels] as StoryProject["panels"];
                        nextPanels[panelIdx] = {
                          ...nextPanels[panelIdx],
                          exampleText: e.target.value,
                        };
                        return { ...prev, panels: nextPanels };
                      })
                    }
                    placeholder="Hoặc tự gõ ví dụ của nhóm em..."
                    className="min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                {/* Dialogue Box (<= 20 words) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`dialogue-${guide.panelKey}`}
                      className="text-xs font-semibold text-slate-700"
                    >
                      Lời thoại nhân vật (tự viết, ≤ 20 chữ)
                    </label>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        isOverLimit
                          ? "text-red-600"
                          : wordCount > 0
                            ? "text-emerald-700"
                            : "text-slate-400"
                      }`}
                    >
                      {wordCount}/20 chữ
                    </span>
                  </div>
                  <textarea
                    id={`dialogue-${guide.panelKey}`}
                    rows={3}
                    value={panel.dialogue}
                    onChange={(e) =>
                      onUpdateProject((prev) => {
                        const nextPanels = [...prev.panels] as StoryProject["panels"];
                        nextPanels[panelIdx] = {
                          ...nextPanels[panelIdx],
                          dialogue: e.target.value,
                        };
                        return { ...prev, panels: nextPanels };
                      })
                    }
                    placeholder={guide.sampleDialoguePlaceholder}
                    className={`w-full resize-none rounded-xl border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      isOverLimit
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                        : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
                    }`}
                  />
                  {isOverLimit && (
                    <p className="text-xs font-medium text-red-600">
                      Lời thoại đang dài hơn 20 chữ — em rút gọn lại cho dễ đọc trên khung truyện nhé.
                    </p>
                  )}
                  <p className="text-xs text-slate-500">
                    Gợi ý kiểm tra: {guide.teacherCheckQuestion}
                  </p>
                </div>
              </div>

              {/* Quick action to jump directly to drawing this panel */}
              <div className="mt-5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => onGoToDrawing(panelIdx)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-blue-600 hover:bg-blue-50 hover:text-blue-700"
                >
                  <span>
                    {panel.artworkDataUrl
                      ? `Mở lại bản vẽ ${guide.panelKey}`
                      : `Vẽ hình cho ${guide.panelKey}`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Primary Step Transition Footer */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-slate-900">
            Xong thẻ kịch bản? Chuyển sang Hoạt động 3: Vẽ nhân vật và cảnh
          </p>
          <p className="text-xs text-slate-600">
            Mỗi cặp chọn 1 trong 3 cách vẽ ngay trong ứng dụng: Tự vẽ · AutoDraw tại chỗ · Vẽ tay trên giấy rồi chụp.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onGoToDrawing(0)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
        >
          Sang bước 2: Vẽ 3 khung
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
