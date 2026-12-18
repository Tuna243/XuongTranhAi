export type BubbleEffectType =
  | "speech"
  | "thought"
  | "shout"
  | "sfx"
  | "narration"
  | "reward_tag";

export interface BubbleStyleOption {
  id: BubbleEffectType;
  label: string;
  defaultBg: string;
  defaultText: string;
  defaultBorder: string;
  hasTail: boolean;
}

export const BUBBLE_STYLE_OPTIONS: BubbleStyleOption[] = [
  {
    id: "speech",
    label: "Hộp thoại nói",
    defaultBg: "#ffffff",
    defaultText: "#0f172a",
    defaultBorder: "#0f172a",
    hasTail: true,
  },
  {
    id: "thought",
    label: "Mây suy nghĩ",
    defaultBg: "#f0f9ff",
    defaultText: "#0c4a6e",
    defaultBorder: "#0284c7",
    hasTail: true,
  },
  {
    id: "shout",
    label: "Bùng nổ bất ngờ",
    defaultBg: "#fef08a",
    defaultText: "#991b1b",
    defaultBorder: "#dc2626",
    hasTail: false,
  },
  {
    id: "sfx",
    label: "Hiệu ứng âm thanh",
    defaultBg: "#fed7aa",
    defaultText: "#9a3412",
    defaultBorder: "#ea580c",
    hasTail: false,
  },
  {
    id: "narration",
    label: "Khung dẫn chuyện",
    defaultBg: "#fef9c3",
    defaultText: "#1e293b",
    defaultBorder: "#0f172a",
    hasTail: false,
  },
  {
    id: "reward_tag",
    label: "Nhãn thưởng / gán nhãn",
    defaultBg: "#dcfce7",
    defaultText: "#14532d",
    defaultBorder: "#059669",
    hasTail: false,
  },
];

export const BUBBLE_FILL_PRESETS = [
  { bg: "#ffffff", text: "#0f172a", border: "#0f172a", label: "Trắng" },
  { bg: "#fef08a", text: "#713f12", border: "#b45309", label: "Vàng nổi" },
  { bg: "#e0f2fe", text: "#0c4a6e", border: "#0284c7", label: "Xanh trời" },
  { bg: "#dcfce7", text: "#14532d", border: "#059669", label: "Xanh lá" },
  { bg: "#fee2e2", text: "#991b1b", border: "#dc2626", label: "Đỏ cảnh báo" },
];

export const QUICK_FX_TEXTS = [
  "Ối! Đụng tường!",
  "Ting! +1 ★",
  "-1 Phạt!",
  "Tìm thấy rồi!",
  "Đáp án đây!",
  "Giống nhau nè!",
  "Bíp bíp!",
  "Nhãn: Cá",
];

export interface BubbleRenderConfig {
  style: BubbleEffectType;
  text: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
  tailSide: "left" | "right";
}

/**
 * Generates jagged starburst polygon points inside (0..w, 0..h).
 */
export function getStarburstPoints(
  w: number,
  h: number,
  spikes = 14,
  innerRatio = 0.78
): Array<[number, number]> {
  const cx = w / 2;
  const cy = h / 2;
  const rxOuter = w * 0.48;
  const ryOuter = h * 0.46;
  const rxInner = rxOuter * innerRatio;
  const ryInner = ryOuter * innerRatio;
  const pts: Array<[number, number]> = [];
  const total = spikes * 2;

  for (let i = 0; i < total; i++) {
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const rx = i % 2 === 0 ? rxOuter : rxInner;
    const ry = i % 2 === 0 ? ryOuter : ryInner;
    pts.push([cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry]);
  }
  return pts;
}

/**
 * Returns the outer SVG path for a bubble shape in a 300x180 coordinate box.
 */
export function getBubbleSvgPaths(
  style: BubbleEffectType,
  tailSide: "left" | "right"
): { mainPath: string; extras: Array<{ type: "circle"; cx: number; cy: number; r: number }> } {
  if (style === "speech") {
    const tail =
      tailSide === "left"
        ? "L108 134 L62 170 L78 134"
        : "L222 134 L238 170 L192 134";
    return {
      mainPath: `M34 16 L266 16 Q288 16 288 38 L288 112 Q288 134 266 134 ${tail} L34 134 Q12 134 12 112 L12 38 Q12 16 34 16 Z`,
      extras: [],
    };
  }

  if (style === "thought") {
    const mainPath =
      "M58 130 C24 130 14 104 28 84 C14 60 36 32 66 36 C82 14 126 12 148 28 C174 10 220 16 234 38 C268 34 288 60 274 86 C290 108 272 132 240 130 C222 144 186 142 168 132 C148 144 112 144 96 132 C82 140 68 136 58 130 Z";
    const extras =
      tailSide === "left"
        ? [
            { type: "circle" as const, cx: 82, cy: 150, r: 9 },
            { type: "circle" as const, cx: 60, cy: 166, r: 5.5 },
          ]
        : [
            { type: "circle" as const, cx: 218, cy: 150, r: 9 },
            { type: "circle" as const, cx: 240, cy: 166, r: 5.5 },
          ];
    return { mainPath, extras };
  }

  if (style === "shout") {
    const pts = getStarburstPoints(300, 176, 14, 0.77);
    const d =
      pts
        .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
        .join(" ") + " Z";
    return { mainPath: d, extras: [] };
  }

  if (style === "sfx") {
    const pts = getStarburstPoints(300, 176, 10, 0.72);
    const d =
      pts
        .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
        .join(" ") + " Z";
    return { mainPath: d, extras: [] };
  }

  if (style === "narration") {
    return {
      mainPath: "M12 24 L288 24 L288 148 L12 148 Z",
      extras: [],
    };
  }

  // reward_tag: slanted comic badge / ribbon
  return {
    mainPath: "M26 30 L286 30 L274 142 L14 142 Z",
    extras: [],
  };
}

function wrapBubbleLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

/**
 * Stamps a comic effect bubble crisply onto a 2D canvas centered at (cx, cy) with width `width`.
 */
export function drawComicBubbleOnCanvas(
  ctx: CanvasRenderingContext2D,
  config: BubbleRenderConfig,
  cx: number,
  cy: number,
  width: number
) {
  const height = width * 0.6;
  const scaleX = width / 300;
  const scaleY = height / 180;
  const { mainPath, extras } = getBubbleSvgPaths(config.style, config.tailSide);

  ctx.save();
  ctx.translate(cx - width / 2, cy - height / 2);

  // Subtle drop shadow for comic pop
  ctx.save();
  ctx.scale(scaleX, scaleY);
  ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 4;

  const p2d = new Path2D(mainPath);
  ctx.fillStyle = config.bgColor;
  ctx.fill(p2d);

  ctx.shadowColor = "transparent";
  ctx.strokeStyle = config.borderColor;
  ctx.lineWidth = config.style === "shout" || config.style === "sfx" ? 6 : 5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke(p2d);

  for (const circle of extras) {
    ctx.beginPath();
    ctx.arc(circle.cx, circle.cy, circle.r, 0, Math.PI * 2);
    ctx.fillStyle = config.bgColor;
    ctx.fill();
    ctx.strokeStyle = config.borderColor;
    ctx.lineWidth = 4.5;
    ctx.stroke();
  }
  ctx.restore();

  // Render centered wrapped text inside safe inner box
  const displayText =
    config.style === "sfx" || config.style === "shout"
      ? config.text.trim().toUpperCase()
      : config.text.trim();

  if (displayText) {
    const innerMaxW =
      config.style === "shout" || config.style === "sfx" ? width * 0.58 : width * 0.78;
    const baseFontSize =
      config.style === "sfx"
        ? Math.round(width * 0.105)
        : config.style === "shout"
          ? Math.round(width * 0.088)
          : Math.round(width * 0.082);

    let fontSize = Math.max(14, Math.min(34, baseFontSize));
    const fontFamily =
      config.style === "sfx" || config.style === "shout"
        ? '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif'
        : '"Plus Jakarta Sans", sans-serif';

    ctx.font = `700 ${fontSize}px ${fontFamily}`;
    let lines = wrapBubbleLines(ctx, displayText, innerMaxW);
    while (lines.length > 3 && fontSize > 13) {
      fontSize -= 2;
      ctx.font = `700 ${fontSize}px ${fontFamily}`;
      lines = wrapBubbleLines(ctx, displayText, innerMaxW);
    }

    const lineHeight = fontSize * 1.24;
    const totalTextH = lines.length * lineHeight;
    const textCenterY =
      config.style === "speech"
        ? height * 0.42
        : config.style === "thought"
          ? height * 0.45
          : height * 0.48;
    const startY = textCenterY - totalTextH / 2 + lineHeight / 2;

    ctx.save();
    if (config.style === "sfx") {
      ctx.translate(width / 2, textCenterY);
      ctx.rotate(-0.08);
      ctx.translate(-width / 2, -textCenterY);
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = config.textColor;

    lines.slice(0, 4).forEach((line, idx) => {
      if (config.style === "sfx") {
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#ffffff";
        ctx.strokeText(line, width / 2, startY + idx * lineHeight);
      }
      ctx.fillText(line, width / 2, startY + idx * lineHeight);
    });
    ctx.restore();
  }

  ctx.restore();
}
