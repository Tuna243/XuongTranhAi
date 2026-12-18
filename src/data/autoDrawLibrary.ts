import type { VectorShapeItem } from "../types";

/**
 * Curated AutoDraw-style crisp vector illustrations (120x120 viewBox)
 * tailored for Grade 7 AI Lesson 7 ("Ba lớp học của máy").
 */
export const AUTODRAW_CATALOG: VectorShapeItem[] = [
  // Nhân vật
  {
    id: "robot",
    label: "Robot học sinh",
    category: "nhân vật",
    paths: [
      "M60 12 L60 24",
      "M55 12 A5 5 0 1 0 65 12 A5 5 0 1 0 55 12",
      "M32 24 L88 24 Q94 24 94 30 L94 60 Q94 66 88 66 L32 66 Q26 66 26 60 L26 30 Q26 24 32 24 Z",
      "M42 42 A5 5 0 1 0 52 42 A5 5 0 1 0 42 42",
      "M68 42 A5 5 0 1 0 78 42 A5 5 0 1 0 68 42",
      "M46 55 Q60 62 74 55",
      "M36 66 L84 66 L80 96 L40 96 Z",
      "M26 72 L14 84",
      "M94 72 L106 84",
      "M48 96 L48 110",
      "M72 96 L72 110",
    ],
  },
  {
    id: "mana",
    label: "Bạn Mana",
    category: "nhân vật",
    paths: [
      "M60 18 A20 20 0 1 0 60 58 A20 20 0 1 0 60 18",
      "M42 32 Q60 14 78 32",
      "M52 38 A2.5 2.5 0 1 0 52 43 A2.5 2.5 0 1 0 52 38",
      "M68 38 A2.5 2.5 0 1 0 68 43 A2.5 2.5 0 1 0 68 38",
      "M53 48 Q60 54 67 48",
      "M42 62 L78 62 L84 96 L36 96 Z",
      "M42 66 L24 80",
      "M78 66 L96 80",
      "M48 96 L48 112",
      "M72 96 L72 112",
    ],
  },
  {
    id: "cat",
    label: "Chú mèo",
    category: "nhân vật",
    paths: [
      "M34 46 L28 22 L48 34 Q60 30 72 34 L92 22 L86 46 Q94 64 82 78 Q60 90 38 78 Q26 64 34 46 Z",
      "M46 54 A3.5 3.5 0 1 0 53 54 A3.5 3.5 0 1 0 46 54",
      "M67 54 A3.5 3.5 0 1 0 74 54 A3.5 3.5 0 1 0 67 54",
      "M56 62 L64 62 L60 67 Z",
      "M60 67 Q55 73 50 70",
      "M60 67 Q65 73 70 70",
      "M20 58 L38 60",
      "M20 66 L38 65",
      "M82 60 L100 58",
      "M82 65 L100 66",
      "M42 82 L38 106 L82 106 L78 82",
    ],
  },
  {
    id: "teacher",
    label: "Cô giáo & bảng",
    category: "nhân vật",
    paths: [
      "M14 18 L66 18 L66 56 L14 56 Z",
      "M24 30 L54 30",
      "M24 42 L46 42",
      "M84 26 A12 12 0 1 0 84 50 A12 12 0 1 0 84 26",
      "M70 54 L98 54 L104 102 L64 102 Z",
      "M70 60 L48 44",
    ],
  },
  {
    id: "dog",
    label: "Chú chó",
    category: "nhân vật",
    paths: [
      "M34 44 Q20 48 22 68 Q24 76 34 68",
      "M86 44 Q100 48 98 68 Q96 76 86 68",
      "M34 42 Q60 26 86 42 Q90 72 60 80 Q30 72 34 42 Z",
      "M48 52 A3 3 0 1 0 54 52 A3 3 0 1 0 48 52",
      "M66 52 A3 3 0 1 0 72 52 A3 3 0 1 0 66 52",
      "M54 62 Q60 58 66 62 Q60 70 54 62 Z",
      "M44 78 L40 106 L80 106 L76 78",
    ],
  },
  {
    id: "bird",
    label: "Chú chim",
    category: "nhân vật",
    paths: [
      "M28 66 Q42 34 74 44 Q90 48 92 64 Q82 84 52 84 Q34 84 28 66 Z",
      "M92 56 L108 60 L92 66",
      "M28 66 L14 56 L18 72 Z",
      "M48 62 Q64 52 72 66 Q58 72 48 62 Z",
      "M78 52 A2.5 2.5 0 1 0 78 57 A2.5 2.5 0 1 0 78 52",
      "M54 84 L50 102",
      "M66 84 L68 102",
    ],
  },

  // Lớp 1: Lớp có đáp án (AI for Oceans, trái cây, thư rác, chữ viết)
  {
    id: "fish",
    label: "Con cá",
    category: "lớp 1: đáp án",
    paths: [
      "M30 60 Q58 26 94 56 Q98 60 94 64 Q58 94 30 60 Z",
      "M32 60 L12 40 L18 60 L12 80 Z",
      "M56 42 Q64 26 76 42",
      "M78 55 A3.5 3.5 0 1 0 78 62 A3.5 3.5 0 1 0 78 55",
      "M62 46 Q56 60 62 74",
    ],
  },
  {
    id: "bottle",
    label: "Chai nhựa (rác)",
    category: "lớp 1: đáp án",
    paths: [
      "M50 14 L70 14 L70 24 L50 24 Z",
      "M53 24 L53 34 L38 48 L38 102 Q38 108 44 108 L76 108 Q82 108 82 102 L82 48 L67 34 L67 24",
      "M38 62 L82 62",
      "M38 82 L82 82",
      "M48 72 L72 72",
    ],
  },
  {
    id: "apple",
    label: "Quả táo",
    category: "lớp 1: đáp án",
    paths: [
      "M60 36 C44 26 24 40 28 66 C32 92 48 104 60 98 C72 104 88 92 92 66 C96 40 76 26 60 36 Z",
      "M60 36 Q62 20 70 16",
      "M62 24 Q76 14 82 24 Q72 30 62 24 Z",
      "M40 52 Q38 62 42 70",
    ],
  },
  {
    id: "banana",
    label: "Quả chuối",
    category: "lớp 1: đáp án",
    paths: [
      "M84 22 Q94 56 66 86 Q44 104 20 94 Q16 86 24 82 Q52 80 68 58 Q78 40 76 22 Z",
      "M76 22 L84 22 L86 14 L78 14 Z",
      "M36 86 Q60 76 74 48",
    ],
  },
  {
    id: "email",
    label: "Thư / Lọc thư rác",
    category: "lớp 1: đáp án",
    paths: [
      "M16 32 L104 32 L104 88 L16 88 Z",
      "M16 32 L60 66 L104 32",
      "M16 88 L46 60",
      "M104 88 L74 60",
    ],
  },
  {
    id: "trash",
    label: "Thùng rác",
    category: "lớp 1: đáp án",
    paths: [
      "M28 32 L92 32",
      "M46 32 L46 22 L74 22 L74 32",
      "M34 32 L40 102 L80 102 L86 32",
      "M50 46 L52 88",
      "M60 46 L60 88",
      "M70 46 L68 88",
    ],
  },
  {
    id: "handwriting",
    label: "Chữ viết tay & bút",
    category: "lớp 1: đáp án",
    paths: [
      "M18 22 L76 22 L76 98 L18 98 Z",
      "M28 42 Q38 30 46 42 Q54 52 64 38",
      "M28 62 Q40 54 50 64 Q58 70 66 58",
      "M28 80 L56 80",
      "M72 88 L102 36 L110 42 L80 94 L68 98 Z",
    ],
  },
  {
    id: "label_tag",
    label: "Thẻ gắn nhãn",
    category: "lớp 1: đáp án",
    paths: [
      "M20 56 L62 18 L102 18 L102 58 L60 100 Z",
      "M80 34 A6 6 0 1 0 92 34 A6 6 0 1 0 80 34",
      "M44 58 L70 58",
      "M50 70 L66 70",
    ],
  },
  {
    id: "watermelon",
    label: "Dưa hấu",
    category: "lớp 1: đáp án",
    paths: [
      "M16 44 L104 44 A44 44 0 0 1 16 44 Z",
      "M24 44 A36 36 0 0 0 96 44",
      "M44 58 L46 64",
      "M60 62 L60 68",
      "M76 58 L74 64",
    ],
  },

  // Lớp 2: Lớp tự khám phá (gom nhóm, nhạc, video, ảnh phong cảnh)
  {
    id: "music",
    label: "Nốt nhạc / Bài hát",
    category: "lớp 2: khám phá",
    paths: [
      "M44 84 L44 30 L94 20 L94 74",
      "M44 44 L94 34",
      "M26 84 A10 8 0 1 0 46 84 A10 8 0 1 0 26 84",
      "M76 74 A10 8 0 1 0 96 74 A10 8 0 1 0 76 74",
    ],
  },
  {
    id: "video",
    label: "Gợi ý video",
    category: "lớp 2: khám phá",
    paths: [
      "M14 28 L106 28 Q110 28 110 34 L110 86 Q110 92 104 92 L16 92 Q10 92 10 86 L10 34 Q10 28 14 28 Z",
      "M50 44 L50 76 L78 60 Z",
    ],
  },
  {
    id: "landscape_photo",
    label: "Ảnh phong cảnh",
    category: "lớp 2: khám phá",
    paths: [
      "M14 24 L106 24 L106 96 L14 96 Z",
      "M14 82 L44 50 L66 72 L82 56 L106 82",
      "M76 40 A8 8 0 1 0 92 40 A8 8 0 1 0 76 40",
    ],
  },
  {
    id: "clusters",
    label: "Gom nhóm dữ liệu",
    category: "lớp 2: khám phá",
    paths: [
      "M14 44 A22 22 0 1 0 58 44 A22 22 0 1 0 14 44",
      "M62 42 A22 22 0 1 0 106 42 A22 22 0 1 0 62 42",
      "M38 84 A22 22 0 1 0 82 84 A22 22 0 1 0 38 84",
      "M28 40 A4 4 0 1 0 36 40 A4 4 0 1 0 28 40",
      "M40 48 A4 4 0 1 0 48 48 A4 4 0 1 0 40 48",
      "M78 36 L86 36 L86 44 L78 44 Z",
      "M88 46 L96 46 L96 54 L88 54 Z",
      "M56 76 L64 76 L60 86 Z",
    ],
  },
  {
    id: "magnifying_glass",
    label: "Kính lúp khám phá",
    category: "lớp 2: khám phá",
    paths: [
      "M22 50 A28 28 0 1 0 78 50 A28 28 0 1 0 22 50",
      "M70 70 L102 102",
      "M36 42 Q44 32 56 34",
    ],
  },
  {
    id: "headphones",
    label: "Tai nghe nhạc",
    category: "lớp 2: khám phá",
    paths: [
      "M24 68 A36 36 0 0 1 96 68",
      "M16 64 L32 64 L32 94 L16 94 Q12 94 12 88 L12 70 Q12 64 16 64 Z",
      "M88 64 L104 64 Q108 64 108 70 L108 88 Q108 94 104 94 L88 94 Z",
    ],
  },

  // Lớp 3: Lớp thử thách (robot hút bụi, cờ vua, xe tự lái, mê cung, kẹo, ngôi sao)
  {
    id: "vacuum",
    label: "Robot hút bụi",
    category: "lớp 3: thử thách",
    paths: [
      "M18 62 A42 28 0 1 0 102 62 A42 28 0 1 0 18 62",
      "M18 62 L18 76 A42 28 0 0 0 102 76 L102 62",
      "M46 58 A14 8 0 1 0 74 58 A14 8 0 1 0 46 58",
      "M34 42 Q60 32 86 42",
      "M22 98 L40 98",
      "M50 104 L76 104",
    ],
  },
  {
    id: "chess",
    label: "Quân cờ vua",
    category: "lớp 3: thử thách",
    paths: [
      "M46 28 A14 14 0 1 0 74 28 A14 14 0 1 0 46 28",
      "M42 46 L78 46",
      "M48 46 L40 86 L80 86 L72 46",
      "M30 86 L90 86 L94 102 L26 102 Z",
    ],
  },
  {
    id: "car",
    label: "Xe tự lái",
    category: "lớp 3: thử thách",
    paths: [
      "M14 68 L22 46 Q26 38 36 38 L78 38 Q88 38 92 48 L106 56 L106 78 L14 78 Z",
      "M32 56 L54 56 L54 44 L36 44 Z",
      "M62 56 L84 56 L78 44 L62 44 Z",
      "M26 80 A10 10 0 1 0 46 80 A10 10 0 1 0 26 80",
      "M74 80 A10 10 0 1 0 94 80 A10 10 0 1 0 74 80",
      "M50 26 Q60 18 70 26",
      "M55 32 Q60 27 65 32",
    ],
  },
  {
    id: "maze",
    label: "Mê cung thử thách",
    category: "lớp 3: thử thách",
    paths: [
      "M16 16 L104 16 L104 104 L16 104 Z",
      "M16 40 L60 40 L60 64",
      "M40 16 L40 28",
      "M80 16 L80 64 L40 64",
      "M36 82 L88 82 L88 44",
      "M16 82 L24 82",
    ],
  },
  {
    id: "candy",
    label: "Kẹo thưởng",
    category: "lớp 3: thử thách",
    paths: [
      "M36 60 A24 18 0 1 0 84 60 A24 18 0 1 0 36 60",
      "M36 60 L14 42 L18 60 L14 78 Z",
      "M84 60 L106 42 L102 60 L106 78 Z",
      "M52 44 Q60 60 52 76",
      "M68 44 Q60 60 68 76",
    ],
  },
  {
    id: "star",
    label: "Ngôi sao thưởng",
    category: "lớp 3: thử thách",
    paths: [
      "M60 14 L73 43 L105 46 L81 67 L88 99 L60 82 L32 99 L39 67 L15 46 L47 43 Z",
    ],
  },
  {
    id: "trophy",
    label: "Cúp chiến thắng",
    category: "lớp 3: thử thách",
    paths: [
      "M34 22 L86 22 L82 56 Q80 76 60 76 Q40 76 38 56 Z",
      "M36 30 Q18 30 20 48 Q22 60 38 58",
      "M84 30 Q102 30 100 48 Q98 60 82 58",
      "M60 76 L60 96",
      "M40 96 L80 96 L84 106 L36 106 Z",
    ],
  },

  // Đồ vật & cảnh
  {
    id: "sun",
    label: "Mặt trời",
    category: "đồ vật & cảnh",
    paths: [
      "M38 60 A22 22 0 1 0 82 60 A22 22 0 1 0 38 60",
      "M60 14 L60 28",
      "M60 92 L60 106",
      "M14 60 L28 60",
      "M92 60 L106 60",
      "M27 27 L37 37",
      "M83 83 L93 93",
      "M93 27 L83 37",
      "M37 83 L27 93",
    ],
  },
  {
    id: "tree",
    label: "Cây xanh",
    category: "đồ vật & cảnh",
    paths: [
      "M52 72 L52 106 L68 106 L68 72",
      "M34 72 Q18 68 24 50 Q26 32 44 30 Q56 14 74 26 Q94 28 94 48 Q102 68 84 72 Z",
    ],
  },
  {
    id: "house",
    label: "Ngôi nhà / Trường học",
    category: "đồ vật & cảnh",
    paths: [
      "M16 58 L60 20 L104 58",
      "M26 54 L26 102 L94 102 L94 54",
      "M50 102 L50 70 L70 70 L70 102",
      "M34 66 L44 66 L44 76 L34 76 Z",
      "M76 66 L86 66 L86 76 L76 76 Z",
    ],
  },
  {
    id: "computer",
    label: "Máy tính / Bảng",
    category: "đồ vật & cảnh",
    paths: [
      "M18 24 L102 24 L102 80 L18 80 Z",
      "M26 32 L94 32 L94 72 L26 72 Z",
      "M50 80 L46 96 L74 96 L70 80",
      "M36 96 L84 96",
    ],
  },
  {
    id: "book",
    label: "Quyển sách",
    category: "đồ vật & cảnh",
    paths: [
      "M16 30 Q38 22 60 32 Q82 22 104 30 L104 92 Q82 84 60 94 Q38 84 16 92 Z",
      "M60 32 L60 94",
      "M26 46 L50 48",
      "M26 60 L50 62",
      "M70 48 L94 46",
      "M70 62 L94 60",
    ],
  },
  {
    id: "lightbulb",
    label: "Bóng đèn ý tưởng",
    category: "đồ vật & cảnh",
    paths: [
      "M44 74 Q32 62 34 46 A26 26 0 1 1 86 46 Q88 62 76 74 L74 86 L46 86 Z",
      "M48 94 L72 94",
      "M52 102 L68 102",
      "M60 10 L60 16",
      "M18 46 L24 46",
      "M96 46 L102 46",
    ],
  },
  {
    id: "boat",
    label: "Con thuyền",
    category: "đồ vật & cảnh",
    paths: [
      "M16 76 L104 76 L90 98 L30 98 Z",
      "M60 76 L60 22 L92 66 L60 66",
      "M54 70 L54 34 L28 70 Z",
      "M12 106 Q36 98 60 106 Q84 114 108 106",
    ],
  },
  {
    id: "plane",
    label: "Máy bay",
    category: "đồ vật & cảnh",
    paths: [
      "M16 64 L50 56 L66 20 L76 20 L68 54 L98 48 L108 54 L98 62 L68 68 L74 96 L64 96 L50 70 L20 74 Z",
    ],
  },
  {
    id: "bicycle",
    label: "Xe đạp",
    category: "đồ vật & cảnh",
    paths: [
      "M16 82 A16 16 0 1 0 48 82 A16 16 0 1 0 16 82",
      "M72 82 A16 16 0 1 0 104 82 A16 16 0 1 0 72 82",
      "M32 82 L56 82 L76 52 L44 52 Z",
      "M76 52 L88 82",
      "M72 42 L84 42",
      "M38 46 L50 46",
    ],
  },
  {
    id: "soccer",
    label: "Quả bóng đá",
    category: "đồ vật & cảnh",
    paths: [
      "M20 60 A40 40 0 1 0 100 60 A40 40 0 1 0 20 60",
      "M60 44 L74 54 L68 70 L52 70 L46 54 Z",
      "M60 44 L60 22",
      "M74 54 L96 48",
      "M68 70 L82 92",
      "M52 70 L38 92",
      "M46 54 L24 48",
    ],
  },
  {
    id: "flower",
    label: "Bông hoa",
    category: "đồ vật & cảnh",
    paths: [
      "M48 52 A12 12 0 1 0 72 52 A12 12 0 1 0 48 52",
      "M60 40 Q48 16 60 16 Q72 16 60 40",
      "M72 52 Q96 40 96 52 Q96 64 72 52",
      "M60 64 Q72 84 60 84 Q48 84 60 64",
      "M48 52 Q24 64 24 52 Q24 40 48 52",
      "M60 84 L60 108",
      "M60 96 Q76 90 78 100 Q68 106 60 96",
    ],
  },
  {
    id: "cloud",
    label: "Đám mây",
    category: "đồ vật & cảnh",
    paths: [
      "M32 82 Q16 82 16 66 Q16 52 30 50 Q36 30 58 32 Q76 28 84 46 Q104 48 104 66 Q104 82 88 82 Z",
    ],
  },
];

export const AUTODRAW_CATALOG_BY_ID: Record<string, VectorShapeItem> = Object.fromEntries(
  AUTODRAW_CATALOG.map((item) => [item.id, item])
);
