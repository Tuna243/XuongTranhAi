import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "12mb" }));

const SAFE_SVG_PATH_RE = /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s+-]+$/;

function sanitizePaths(paths: unknown): string[] {
  if (!Array.isArray(paths)) return [];
  return paths
    .filter((p): p is string => typeof p === "string")
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && p.length <= 2000 && SAFE_SVG_PATH_RE.test(p))
    .slice(0, 14);
}

function extractBase64(dataUrlOrBase64: string): { data: string; mimeType: string } {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrlOrBase64);
  if (match) {
    return { mimeType: match[1], data: match[2] };
  }
  return { mimeType: "image/png", data: dataUrlOrBase64 };
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Thiếu GEMINI_API_KEY trên máy chủ. Hãy kiểm tra trong mục Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("GEMINI_API_KEY")) {
    return { status: 500, message: raw };
  }
  if (raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED") || raw.includes("403")) {
    return {
      status: 403,
      message: "Khóa API chưa hợp lệ hoặc thiếu quyền. Hãy kiểm tra lại trong mục Settings > Secrets.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message: "Hệ thống nhận diện đang tạm quá tải lượt gọi. Hãy đợi vài giây rồi thử lại nhé.",
    };
  }
  return {
    status: 500,
    message: `Không thể nhận diện hình vẽ lúc này: ${raw.slice(0, 160)}`,
  };
}

app.post("/api/autodraw", async (req, res) => {
  try {
    const { imageBase64, catalogIds, contextHint } = req.body as {
      imageBase64?: string;
      catalogIds?: string[];
      contextHint?: string;
    };

    if (!imageBase64 || typeof imageBase64 !== "string") {
      res.status(400).json({ error: "Chưa có nét vẽ để nhận diện." });
      return;
    }

    const ai = getAiClient();
    const { data, mimeType } = extractBase64(imageBase64);
    const allowedCatalog = Array.isArray(catalogIds)
      ? catalogIds.filter((id): id is string => typeof id === "string").slice(0, 60)
      : [];

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction:
        "Bạn là bộ nhận diện nét vẽ phác thảo kiểu AutoDraw dành cho học sinh lớp 7 vẽ truyện tranh giáo dục AI. " +
        "Nhiệm vụ: nhìn ảnh nét vẽ phác thảo của học sinh, đoán học sinh đang muốn vẽ vật thể/nhân vật gì, " +
        "chọn các ID khớp nhất từ danh sách catalogIds (tối đa 5 ID, sắp xếp từ giống nhất đến gần giống), " +
        "và tạo thêm 2 hình vẽ vector SVG sạch gọn (dùng danh sách path d trong hệ tọa độ 0..120, nét rõ ràng tối giản kiểu AutoDraw) " +
        "phù hợp với nét phác thảo đó. Luôn trả lời bằng tiếng Việt ngắn gọn, thân thiện.",
      input: [
        {
          type: "image",
          mime_type: mimeType,
          data,
        },
        {
          type: "text",
          text:
            `Hãy nhận diện nét vẽ phác thảo trong ảnh này.${contextHint ? ` Ngữ cảnh khung truyện: ${contextHint}.` : ""}\n` +
            `Danh sách catalogIds có sẵn: ${allowedCatalog.join(", ")}.\n` +
            `Trả về JSON theo schema: recognizedLabel (tên tiếng Việt ngắn 1-4 từ), matchedIds (các ID có trong catalogIds), ` +
            `và customSuggestions (2 gợi ý hình SVG sạch, mỗi gợi ý có label tiếng Việt và mảng paths chứa các chuỗi lệnh SVG path d hợp lệ trong khung 120x120, viền gọn dễ hiểu).`,
        },
      ],
      generation_config: { thinking_level: "low" },
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            recognizedLabel: {
              type: "string",
              description: "Tên tiếng Việt ngắn gọn của hình học sinh đang phác thảo",
            },
            matchedIds: {
              type: "array",
              items: { type: "string" },
              description: "Tối đa 5 ID từ catalogIds khớp nhất với nét vẽ",
            },
            customSuggestions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  label: { type: "string" },
                  paths: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: ["label", "paths"],
              },
            },
          },
          required: ["recognizedLabel", "matchedIds", "customSuggestions"],
        },
      },
    });

    const rawText = interaction.output_text?.trim() ?? "{}";
    const parsed = JSON.parse(rawText) as {
      recognizedLabel?: string;
      matchedIds?: unknown;
      customSuggestions?: Array<{ label?: string; paths?: unknown }>;
    };

    const allowedSet = new Set(allowedCatalog);
    const matchedIds = Array.isArray(parsed.matchedIds)
      ? parsed.matchedIds.filter((id): id is string => typeof id === "string" && allowedSet.has(id)).slice(0, 6)
      : [];

    const customSuggestions = Array.isArray(parsed.customSuggestions)
      ? parsed.customSuggestions
          .map((item, idx) => ({
            id: `ai_custom_${Date.now()}_${idx}`,
            label: typeof item.label === "string" && item.label.trim() ? item.label.trim() : "Hình gợi ý",
            paths: sanitizePaths(item.paths),
          }))
          .filter((item) => item.paths.length > 0)
          .slice(0, 2)
      : [];

    res.json({
      recognizedLabel:
        typeof parsed.recognizedLabel === "string" && parsed.recognizedLabel.trim()
          ? parsed.recognizedLabel.trim()
          : "Nét vẽ phác thảo",
      matchedIds,
      customSuggestions,
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post("/api/recognize-drawing", async (req, res) => {
  try {
    const { imageBase64, catalogIds } = req.body as {
      imageBase64?: string;
      catalogIds?: string[];
    };

    if (!imageBase64 || typeof imageBase64 !== "string") {
      res.status(400).json({ error: "Chưa có ảnh chụp tranh vẽ tay." });
      return;
    }

    const ai = getAiClient();
    const { data, mimeType } = extractBase64(imageBase64);
    const allowedCatalog = Array.isArray(catalogIds)
      ? catalogIds.filter((id): id is string => typeof id === "string").slice(0, 60)
      : [];

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      system_instruction:
        "Bạn là công cụ hỗ trợ học sinh lớp 7 số hóa tranh vẽ tay trên giấy A6 vào truyện tranh. " +
        "QUY TẮC AN TOÀN QUAN TRỌNG: Nếu ảnh có xuất hiện khuôn mặt người thật hoặc người thật (không phải hình vẽ trên giấy), " +
        "bắt buộc đặt containsRealPersonOrFace = true. " +
        "Nếu là ảnh chụp tranh vẽ trên giấy: nhận diện nội dung bức vẽ, xác định hộp bao (bbox tọa độ chuẩn hóa 0..1: x, y, width, height) " +
        "ôm trọn phần hình vẽ trên giấy (loại bỏ nền bàn xung quanh), chọn tối đa 3 ID khớp nhất trong catalogIds, " +
        "và tạo mảng vectorPaths (chuỗi lệnh SVG path d trong khung 120x120) mô phỏng nét gọn của hình vẽ tay đó.",
      input: [
        {
          type: "image",
          mime_type: mimeType,
          data,
        },
        {
          type: "text",
          text:
            `Hãy phân tích ảnh chụp tranh vẽ tay này.\n` +
            `Danh sách catalogIds: ${allowedCatalog.join(", ")}.\n` +
            `Trả về JSON gồm: containsRealPersonOrFace (boolean), isPaperDrawing (boolean), detectedTitle (tiếng Việt ngắn gọn), ` +
            `description (1 câu tiếng Việt ngắn gọn khen/mô tả nét vẽ của học sinh), ` +
            `bbox ({ x, y, width, height } đều từ 0 đến 1, vùng chứa hình vẽ chính trên giấy), ` +
            `suggestedCatalogIds (tối đa 3 ID), vectorPaths (mảng chuỗi path d sạch gọn trong khung 120x120).`,
        },
      ],
      generation_config: { thinking_level: "low" },
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            containsRealPersonOrFace: { type: "boolean" },
            isPaperDrawing: { type: "boolean" },
            detectedTitle: { type: "string" },
            description: { type: "string" },
            bbox: {
              type: "object",
              properties: {
                x: { type: "number" },
                y: { type: "number" },
                width: { type: "number" },
                height: { type: "number" },
              },
              required: ["x", "y", "width", "height"],
            },
            suggestedCatalogIds: {
              type: "array",
              items: { type: "string" },
            },
            vectorPaths: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: [
            "containsRealPersonOrFace",
            "isPaperDrawing",
            "detectedTitle",
            "description",
            "bbox",
            "suggestedCatalogIds",
            "vectorPaths",
          ],
        },
      },
    });

    const rawText = interaction.output_text?.trim() ?? "{}";
    const parsed = JSON.parse(rawText) as {
      containsRealPersonOrFace?: boolean;
      isPaperDrawing?: boolean;
      detectedTitle?: string;
      description?: string;
      bbox?: { x?: number; y?: number; width?: number; height?: number };
      suggestedCatalogIds?: unknown;
      vectorPaths?: unknown;
    };

    const allowedSet = new Set(allowedCatalog);
    const clamp01 = (n: unknown, fallback: number) => {
      const val = typeof n === "number" && Number.isFinite(n) ? n : fallback;
      return Math.min(1, Math.max(0, val));
    };

    const bx = clamp01(parsed.bbox?.x, 0.08);
    const by = clamp01(parsed.bbox?.y, 0.08);
    const bw = Math.max(0.15, Math.min(1 - bx, clamp01(parsed.bbox?.width, 0.84)));
    const bh = Math.max(0.15, Math.min(1 - by, clamp01(parsed.bbox?.height, 0.84)));

    res.json({
      containsRealPersonOrFace: Boolean(parsed.containsRealPersonOrFace),
      isPaperDrawing: parsed.isPaperDrawing !== false,
      detectedTitle:
        typeof parsed.detectedTitle === "string" && parsed.detectedTitle.trim()
          ? parsed.detectedTitle.trim()
          : "Tranh vẽ tay",
      description:
        typeof parsed.description === "string" && parsed.description.trim()
          ? parsed.description.trim()
          : "Máy đã nhận ra vùng tranh vẽ trên giấy của nhóm em.",
      bbox: { x: bx, y: by, width: bw, height: bh },
      suggestedCatalogIds: Array.isArray(parsed.suggestedCatalogIds)
        ? parsed.suggestedCatalogIds
            .filter((id): id is string => typeof id === "string" && allowedSet.has(id))
            .slice(0, 3)
        : [],
      vectorPaths: sanitizePaths(parsed.vectorPaths),
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
