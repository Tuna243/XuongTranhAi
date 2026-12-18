import {
  buildAiDisclosureText,
  CLASS_GUIDES,
  COMIC_LAYOUT_OPTIONS,
} from "../data/lessonData";
import type { ComicFrameStyleId, ComicLayoutId, StoryProject } from "../types";

export interface PanelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function computePanelRects(
  layoutId: ComicLayoutId,
  canvasW: number,
  canvasH: number,
  topOffset: number,
  margin: number,
  gap: number
): [PanelRect, PanelRect, PanelRect] {
  const innerW = canvasW - margin * 2;
  const innerH = canvasH - topOffset - margin;

  switch (layoutId) {
    case "horizontal_3": {
      const w = (innerW - gap * 2) / 3;
      return [
        { x: margin, y: topOffset, w, h: innerH },
        { x: margin + w + gap, y: topOffset, w, h: innerH },
        { x: margin + (w + gap) * 2, y: topOffset, w, h: innerH },
      ];
    }
    case "vertical_3": {
      const h = (innerH - gap * 2) / 3;
      return [
        { x: margin, y: topOffset, w: innerW, h },
        { x: margin, y: topOffset + h + gap, w: innerW, h },
        { x: margin, y: topOffset + (h + gap) * 2, w: innerW, h },
      ];
    }
    case "top_wide_2_bottom": {
      const topH = Math.round(innerH * 0.48);
      const bottomH = innerH - topH - gap;
      const halfW = (innerW - gap) / 2;
      return [
        { x: margin, y: topOffset, w: innerW, h: topH },
        { x: margin, y: topOffset + topH + gap, w: halfW, h: bottomH },
        { x: margin + halfW + gap, y: topOffset + topH + gap, w: halfW, h: bottomH },
      ];
    }
    case "two_top_wide_bottom": {
      const topH = Math.round(innerH * 0.47);
      const bottomH = innerH - topH - gap;
      const halfW = (innerW - gap) / 2;
      return [
        { x: margin, y: topOffset, w: halfW, h: topH },
        { x: margin + halfW + gap, y: topOffset, w: halfW, h: topH },
        { x: margin, y: topOffset + topH + gap, w: innerW, h: bottomH },
      ];
    }
    case "left_tall_2_right": {
      const leftW = Math.round(innerW * 0.46);
      const rightW = innerW - leftW - gap;
      const halfH = (innerH - gap) / 2;
      return [
        { x: margin, y: topOffset, w: leftW, h: innerH },
        { x: margin + leftW + gap, y: topOffset, w: rightW, h: halfH },
        { x: margin + leftW + gap, y: topOffset + halfH + gap, w: rightW, h: halfH },
      ];
    }
  }
}

function getFrameStyleColors(styleId: ComicFrameStyleId) {
  if (styleId === "notebook_paper") {
    return {
      pageBg: "#f8fafc",
      panelBg: "#ffffff",
      borderColor: "#334155",
      borderWidth: 3,
      radius: 10,
      gridLines: true,
    };
  }
  if (styleId === "studio_clean") {
    return {
      pageBg: "#f1f5f9",
      panelBg: "#ffffff",
      borderColor: "#cbd5e1",
      borderWidth: 3,
      radius: 20,
      gridLines: false,
    };
  }
  return {
    pageBg: "#ffffff",
    panelBg: "#ffffff",
    borderColor: "#0f172a",
    borderWidth: 5,
    radius: 6,
    gridLines: false,
  };
}

/**
 * Renders the full 3-panel comic strip into a single high-resolution PNG Data URL.
 */
export async function exportComicToDataUrl(project: StoryProject): Promise<string> {
  const layoutMeta =
    COMIC_LAYOUT_OPTIONS.find((item) => item.id === project.layoutId) ??
    COMIC_LAYOUT_OPTIONS[0];
  const width = layoutMeta.exportWidth;
  const height = layoutMeta.exportHeight;
  const style = getFrameStyleColors(project.frameStyle);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Không khởi tạo được khung xuất ảnh.");

  // Page backdrop
  ctx.fillStyle = style.pageBg;
  ctx.fillRect(0, 0, width, height);

  if (style.gridLines) {
    ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
    ctx.lineWidth = 1;
    for (let x = 24; x < width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 24; y < height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  const margin = 42;
  const headerH = 92;
  const gap = 26;

  // Header Banner
  ctx.fillStyle = "#0f172a";
  ctx.font = '700 38px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = "top";
  const displayTitle = project.storyTitle.trim() || "Ba lớp học của máy";
  ctx.fillText(displayTitle, margin, 26);

  ctx.fillStyle = "#475569";
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  const metaLine = `Nhóm Máy ${project.tabletNumber}  ·  Nhân vật chính: ${
    project.mainCharacter.trim() || "Mana"
  }  ·  Giáo dục AI Lớp 7`;
  ctx.fillText(metaLine, margin, 72);

  // Subtle header separator
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(margin, margin + headerH - 18);
  ctx.lineTo(width - margin, margin + headerH - 18);
  ctx.stroke();

  const panelRects = computePanelRects(
    project.layoutId,
    width,
    height,
    margin + headerH,
    margin,
    gap
  );

  // Preload panel images
  const loadedImages = await Promise.all(
    project.panels.map(async (panel) => {
      if (!panel.artworkDataUrl) return null;
      try {
        return await loadImage(panel.artworkDataUrl);
      } catch {
        return null;
      }
    })
  );

  const disclosureText = buildAiDisclosureText(project);

  for (let i = 0; i < 3; i++) {
    const rect = panelRects[i];
    const panel = project.panels[i];
    const guide = CLASS_GUIDES[i];
    const img = loadedImages[i];

    ctx.save();
    drawRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, style.radius);
    ctx.fillStyle = panel.canvasBackgroundColor || style.panelBg;
    ctx.fill();
    ctx.clip();

    // Top bar strip inside each panel for class name
    const ribbonH = 56;
    const footerDisclosureH = i === 2 ? 62 : 0;
    const artTop = rect.y + ribbonH;
    const artHeight = rect.h - ribbonH - footerDisclosureH;

    // Draw panel artwork centered & cover/contain neatly
    if (img) {
      const scale = Math.min(rect.w / img.width, artHeight / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const dx = rect.x + (rect.w - drawW) / 2;
      const dy = artTop + (artHeight - drawH) / 2;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    } else {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(rect.x, artTop, rect.w, artHeight);
      ctx.fillStyle = "#94a3b8";
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        `Chưa có hình vẽ cho ${panel.panelKey}`,
        rect.x + rect.w / 2,
        artTop + artHeight / 2
      );
      ctx.textAlign = "left";
    }

    // Panel class header ribbon
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.fillRect(rect.x, rect.y, rect.w, ribbonH);
    ctx.fillStyle = guide.accentHex;
    ctx.fillRect(rect.x, rect.y, rect.w, 6);

    ctx.fillStyle = guide.accentHex;
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.textBaseline = "middle";
    const classLabel = project.showScientificNames
      ? `${panel.panelKey} · ${panel.classTitle} (${panel.scientificName})`
      : `${panel.panelKey} · ${panel.classTitle}`;
    ctx.fillText(classLabel, rect.x + 18, rect.y + 32, rect.w - 36);

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rect.x, rect.y + ribbonH);
    ctx.lineTo(rect.x + rect.w, rect.y + ribbonH);
    ctx.stroke();

    // Dialogue speech bubble
    if (project.showDialogueBubbles && panel.dialogue.trim()) {
      const padX = 18;
      const padY = 14;
      const bubbleW = Math.min(rect.w - 32, 620);
      ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
      const lines = wrapTextLines(ctx, `“${panel.dialogue.trim()}”`, bubbleW - padX * 2);
      const lineHeight = 27;
      const bubbleH = lines.length * lineHeight + padY * 2;
      const bx = rect.x + 16;
      const by =
        panel.bubblePosition === "top"
          ? artTop + 14
          : rect.y + rect.h - footerDisclosureH - bubbleH - 16;

      drawRoundedRect(ctx, bx, by, bubbleW, bubbleH, 16);
      ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.textBaseline = "top";
      lines.forEach((line, idx) => {
        ctx.fillText(line, bx + padX, by + padY + idx * lineHeight);
      });
    }

    // Mandatory AI disclosure box on Khung 3 (K3)
    if (i === 2) {
      const dy = rect.y + rect.h - footerDisclosureH;
      ctx.fillStyle = "#fffbeb";
      ctx.fillRect(rect.x, dy, rect.w, footerDisclosureH);
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rect.x, dy);
      ctx.lineTo(rect.x + rect.w, dy);
      ctx.stroke();

      ctx.fillStyle = "#92400e";
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.textBaseline = "top";
      const dLines = wrapTextLines(ctx, disclosureText, rect.w - 32).slice(0, 2);
      dLines.forEach((line, idx) => {
        ctx.fillText(line, rect.x + 16, dy + 11 + idx * 21);
      });
    }

    ctx.restore();

    // Panel outer frame border
    drawRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, style.radius);
    ctx.strokeStyle =
      project.frameStyle === "studio_clean" ? guide.accentHex : style.borderColor;
    ctx.lineWidth = style.borderWidth;
    ctx.stroke();
  }

  return canvas.toDataURL("image/png");
}

/**
 * Exports a single panel (K1/K2/K3) as a standalone 960x720 PNG (ready for Scratch upload in Activity 4).
 */
export async function exportSinglePanelForScratch(
  project: StoryProject,
  panelIdx: 0 | 1 | 2
): Promise<string> {
  const panel = project.panels[panelIdx];
  const guide = CLASS_GUIDES[panelIdx];
  const width = 960;
  const height = 720;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Không khởi tạo được khung xuất ảnh.");

  ctx.fillStyle = panel.canvasBackgroundColor || "#ffffff";
  ctx.fillRect(0, 0, width, height);

  if (panel.artworkDataUrl) {
    const img = await loadImage(panel.artworkDataUrl);
    const scale = Math.min((width - 24) / img.width, (height - 88) / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (width - dw) / 2, 68 + (height - 88 - dh) / 2, dw, dh);
  }

  // Class corner bar matching Scratch template K1, K2, K3
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.fillRect(0, 0, width, 56);
  ctx.fillStyle = guide.accentHex;
  ctx.fillRect(0, 0, width, 6);
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = "middle";
  ctx.fillText(
    `${panel.panelKey} · ${panel.classTitle}${
      project.showScientificNames ? ` (${panel.scientificName})` : ""
    }`,
    20,
    31
  );

  // Outer comic frame border
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, width - 8, height - 8);

  return canvas.toDataURL("image/png");
}

/**
 * Crops a photographed hand-drawn paper image using the AI-detected bounding box
 * and optionally removes white/gray paper background while sharpening ink/colored-pencil strokes.
 */
export async function processHandDrawnPhoto(
  sourceDataUrl: string,
  bbox: { x: number; y: number; width: number; height: number },
  removePaperBackground: boolean
): Promise<string> {
  const img = await loadImage(sourceDataUrl);
  const sx = Math.max(0, Math.floor(bbox.x * img.width));
  const sy = Math.max(0, Math.floor(bbox.y * img.height));
  const sw = Math.max(40, Math.min(img.width - sx, Math.ceil(bbox.width * img.width)));
  const sh = Math.max(40, Math.min(img.height - sy, Math.ceil(bbox.height * img.height)));

  const maxSide = 720;
  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const outW = Math.max(40, Math.round(sw * scale));
  const outH = Math.max(40, Math.round(sh * scale));

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return sourceDataUrl;

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

  if (removePaperBackground) {
    const imgData = ctx.getImageData(0, 0, outW, outH);
    const data = imgData.data;

    // Estimate paper brightness from the outer 5% border pixels
    let sumLum = 0;
    let count = 0;
    for (let y = 0; y < outH; y++) {
      for (let x = 0; x < outW; x++) {
        if (x < outW * 0.06 || x > outW * 0.94 || y < outH * 0.06 || y > outH * 0.94) {
          const idx = (y * outW + x) * 4;
          const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
          sumLum += lum;
          count++;
        }
      }
    }
    const paperLum = count > 0 ? sumLum / count : 215;
    const whiteThreshold = Math.max(150, paperLum - 26);

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const saturation = maxC - minC;

      // Low-saturation bright pixels are paper background -> make transparent
      if (lum > whiteThreshold && saturation < 28) {
        data[i + 3] = 0;
      } else {
        // Slightly boost contrast of hand-drawn lines & colored pencil
        data[i] = Math.max(0, Math.min(255, Math.round((r - 128) * 1.18 + 118)));
        data[i + 1] = Math.max(0, Math.min(255, Math.round((g - 128) * 1.18 + 118)));
        data[i + 2] = Math.max(0, Math.min(255, Math.round((b - 128) * 1.18 + 118)));
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  return canvas.toDataURL("image/png");
}
