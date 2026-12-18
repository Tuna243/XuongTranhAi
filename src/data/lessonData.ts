import type { ComicFrameStyleId, ComicLayoutId, StoryProject } from "../types";

export const TABLET_NUMBERS = Array.from({ length: 15 }, (_, idx) =>
  String(idx + 1).padStart(2, "0")
);

export const CHARACTER_SUGGESTIONS = [
  "Mana",
  "Chú Robot Mini",
  "Chú Mèo Cam",
  "Bạn Cú Thông Thái",
  "Robot Rùa Xanh",
];

export interface ClassGuide {
  panelKey: "K1" | "K2" | "K3";
  classTitle: string;
  scientificName: string;
  shortPrompt: string;
  howMachineLearns: string;
  accentHex: string;
  lightBgClass: string;
  borderClass: string;
  textAccentClass: string;
  exampleSuggestions: string[];
  sampleDialoguePlaceholder: string;
  teacherCheckQuestion: string;
}

export const CLASS_GUIDES: [ClassGuide, ClassGuide, ClassGuide] = [
  {
    panelKey: "K1",
    classTitle: "Lớp có đáp án",
    scientificName: "Học có giám sát",
    shortPrompt: "Máy học từ dữ liệu đã có con người phân loại, gán nhãn sẵn.",
    howMachineLearns: "Đáp án do con người gán nhãn sẵn",
    accentHex: "#0284c7",
    lightBgClass: "bg-sky-50",
    borderClass: "border-sky-200",
    textAccentClass: "text-sky-700",
    exampleSuggestions: [
      "Nhận diện trái cây ở quầy tự tính tiền",
      "Lọc thư rác trong hộp thư",
      "Nhận diện chữ viết tay",
    ],
    sampleDialoguePlaceholder: "Ví dụ: Cô giáo gắn nhãn táo và chuối, mình học theo đáp án này!",
    teacherCheckQuestion: "Trong khung 1, ai là người gắn nhãn đáp án cho máy học?",
  },
  {
    panelKey: "K2",
    classTitle: "Lớp tự khám phá",
    scientificName: "Học không giám sát",
    shortPrompt: "Không ai gắn nhãn; máy tự tìm điểm giống nhau và quy luật.",
    howMachineLearns: "Tự tìm điểm giống nhau trong dữ liệu không nhãn",
    accentHex: "#059669",
    lightBgClass: "bg-emerald-50",
    borderClass: "border-emerald-200",
    textAccentClass: "text-emerald-700",
    exampleSuggestions: [
      "Gom bài hát giống nhau theo nhịp điệu",
      "Gợi ý video cho người có sở thích giống nhau",
      "Gom ảnh phong cảnh giống nhau",
    ],
    sampleDialoguePlaceholder: "Ví dụ: Không có nhãn sẵn, mình tự gom các bài hát sôi động về một nhóm!",
    teacherCheckQuestion: "Khung 2 của em, máy tự tìm điểm giống nhau ở đâu?",
  },
  {
    panelKey: "K3",
    classTitle: "Lớp thử thách",
    scientificName: "Học tăng cường",
    shortPrompt: "Máy tự thử nhiều lần; đúng được thưởng, sai bị phạt rồi rút kinh nghiệm.",
    howMachineLearns: "Thử nghiệm và rút kinh nghiệm từ thưởng – phạt",
    accentHex: "#d97706",
    lightBgClass: "bg-amber-50",
    borderClass: "border-amber-200",
    textAccentClass: "text-amber-700",
    exampleSuggestions: [
      "Robot hút bụi học đường đi trong nhà",
      "Máy chơi cờ tự luyện hàng triệu ván",
      "Xe tự lái tập chạy trong mô phỏng",
    ],
    sampleDialoguePlaceholder: "Ví dụ: Đi đúng được thưởng sao, đụng tường bị phạt — mình rút kinh nghiệm ngay!",
    teacherCheckQuestion: "Trong khung 3, thưởng là gì và phạt là gì để máy giỏi lên?",
  },
];

export const SAMPLE_STORY_MANA = {
  title: "Ba cách học bơi của Mana",
  subtitle: "Truyện mẫu minh họa Hoạt động 1 (chủ đề khác để tham khảo cách kể)",
  panels: [
    {
      key: "K1",
      classTitle: "Lớp có đáp án",
      scientificName: "Học có giám sát",
      sceneDescription: "Huấn luyện viên đứng cạnh hồ bơi chỉ từng động tác mẫu cho Mana.",
      dialogue: "Thầy chỉ mẫu từng động tác đúng – sai, mình cứ nhìn đáp án mà tập theo!",
      accentHex: "#0284c7",
    },
    {
      key: "K2",
      classTitle: "Lớp tự khám phá",
      scientificName: "Học không giám sát",
      sceneDescription: "Mana ngồi quan sát nhiều người bơi khác nhau và tự phân nhóm kiểu bơi.",
      dialogue: "Không ai chỉ cả, mình tự nhìn xem những kiểu quạt tay nào giống nhau!",
      accentHex: "#059669",
    },
    {
      key: "K3",
      classTitle: "Lớp thử thách",
      scientificName: "Học tăng cường",
      sceneDescription: "Mana tự xuống nước thử nghiệm: chìm thì đổi cách, nổi thì giữ cách đó.",
      dialogue: "Chìm là bị phạt nên mình đổi ngay, nổi lên được thưởng là nhớ luôn cách này!",
      accentHex: "#d97706",
    },
  ],
  criteria: [
    "Mỗi khung thể hiện đúng một cách học của máy",
    "Mỗi khung gắn với một ví dụ đời sống rõ ràng",
    "Lời thoại ngắn gọn (≤ 20 chữ), do nhóm tự viết",
    "Bắt buộc: Khung 3 có nhãn khai báo “Phần AI hỗ trợ”",
  ],
};

export interface ComicLayoutOption {
  id: ComicLayoutId;
  name: string;
  subtitle: string;
  aspectLabel: string;
  exportWidth: number;
  exportHeight: number;
}

export const COMIC_LAYOUT_OPTIONS: ComicLayoutOption[] = [
  {
    id: "horizontal_3",
    name: "Dải 3 khung ngang",
    subtitle: "Truyện tranh 3 ô song song dễ chiếu lên bảng",
    aspectLabel: "16:9 ngang",
    exportWidth: 1920,
    exportHeight: 980,
  },
  {
    id: "top_wide_2_bottom",
    name: "1 khung lớn trên · 2 khung dưới",
    subtitle: "Mở đầu nổi bật ở khung 1, tiếp nối khung 2 và 3",
    aspectLabel: "Trang truyện 4:3",
    exportWidth: 1600,
    exportHeight: 1320,
  },
  {
    id: "two_top_wide_bottom",
    name: "2 khung trên · 1 khung kết lớn",
    subtitle: "Tôn nổi bật Khung 3 thử thách và nhãn AI",
    aspectLabel: "Trang truyện 4:3",
    exportWidth: 1600,
    exportHeight: 1320,
  },
  {
    id: "left_tall_2_right",
    name: "Khung trái cao · 2 khung phải",
    subtitle: "Bố cục tạp chí năng động, cân đối trên máy tính bảng",
    aspectLabel: "Bố cục 16:10",
    exportWidth: 1760,
    exportHeight: 1120,
  },
  {
    id: "vertical_3",
    name: "3 khung xếp dọc",
    subtitle: "Kiểu truyện cuộn dọc, đọc từng khung thật to rõ",
    aspectLabel: "Dọc 2:3",
    exportWidth: 1080,
    exportHeight: 1780,
  },
];

export const COMIC_FRAME_STYLES: Array<{
  id: ComicFrameStyleId;
  name: string;
  description: string;
}> = [
  {
    id: "classic_ink",
    name: "Viền mực truyện tranh",
    description: "Khung nét đen đậm sắc nét, phong cách truyện tranh cổ điển",
  },
  {
    id: "studio_clean",
    name: "Khung hiện đại bo góc",
    description: "Viền thanh lịch theo màu từng lớp học, sạch sáng",
  },
  {
    id: "notebook_paper",
    name: "Trang vở phác thảo",
    description: "Nền giấy vẽ sáng nhẹ kèm viền nét chì học đường",
  },
];

export function countVietnameseWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function buildAiDisclosureText(project: StoryProject): string {
  const autoDrawItems = project.panels.flatMap((panel) =>
    panel.autoDrawNotes.map((note) => `${note} (${panel.panelKey})`)
  );
  const paperItems = project.panels.flatMap((panel) =>
    panel.paperScanNotes.map((note) => `${note} (${panel.panelKey})`)
  );

  const parts: string[] = [];
  if (autoDrawItems.length > 0) {
    parts.push(`AutoDraw gợi ý hình: ${autoDrawItems.join(", ")}`);
  }
  if (paperItems.length > 0) {
    parts.push(`Nhận diện khung tranh vẽ tay: ${paperItems.join(", ")}`);
  }

  const aiPart =
    parts.length > 0
      ? parts.join("; ")
      : "Không dùng AI gợi ý hình (nhóm tự vẽ hoàn toàn)";

  return `Phần AI hỗ trợ: ${aiPart}. Lời thoại và ý tưởng: Nhóm Máy ${project.tabletNumber}.`;
}

export function createInitialProject(): StoryProject {
  return {
    tabletNumber: "01",
    storyTitle: "Ba lớp học của máy",
    mainCharacter: "Mana",
    showScientificNames: false,
    layoutId: "horizontal_3",
    frameStyle: "classic_ink",
    showDialogueBubbles: true,
    panels: [
      {
        panelKey: "K1",
        classTitle: CLASS_GUIDES[0].classTitle,
        scientificName: CLASS_GUIDES[0].scientificName,
        howMachineLearns: CLASS_GUIDES[0].howMachineLearns,
        exampleText: CLASS_GUIDES[0].exampleSuggestions[0],
        dialogue: "",
        artworkDataUrl: null,
        canvasBackgroundColor: "#ffffff",
        usedMethods: [],
        autoDrawNotes: [],
        paperScanNotes: [],
        bubblePosition: "bottom",
      },
      {
        panelKey: "K2",
        classTitle: CLASS_GUIDES[1].classTitle,
        scientificName: CLASS_GUIDES[1].scientificName,
        howMachineLearns: CLASS_GUIDES[1].howMachineLearns,
        exampleText: CLASS_GUIDES[1].exampleSuggestions[0],
        dialogue: "",
        artworkDataUrl: null,
        canvasBackgroundColor: "#ffffff",
        usedMethods: [],
        autoDrawNotes: [],
        paperScanNotes: [],
        bubblePosition: "bottom",
      },
      {
        panelKey: "K3",
        classTitle: CLASS_GUIDES[2].classTitle,
        scientificName: CLASS_GUIDES[2].scientificName,
        howMachineLearns: CLASS_GUIDES[2].howMachineLearns,
        exampleText: CLASS_GUIDES[2].exampleSuggestions[0],
        dialogue: "",
        artworkDataUrl: null,
        canvasBackgroundColor: "#ffffff",
        usedMethods: [],
        autoDrawNotes: [],
        paperScanNotes: [],
        bubblePosition: "bottom",
      },
    ],
    peerReview: {
      criterionMethod: false,
      criterionExample: false,
      criterionDialogue: false,
      praise: "",
      suggestion: "",
    },
  };
}
