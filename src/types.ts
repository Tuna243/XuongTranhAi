export type PanelIndex = 0 | 1 | 2;

export type DrawMethod = "freehand" | "autodraw" | "paper_camera";

export type ComicLayoutId =
  | "horizontal_3"
  | "vertical_3"
  | "top_wide_2_bottom"
  | "two_top_wide_bottom"
  | "left_tall_2_right";

export type ComicFrameStyleId = "classic_ink" | "studio_clean" | "notebook_paper";

export interface VectorShapeItem {
  id: string;
  label: string;
  category: "nhân vật" | "lớp 1: đáp án" | "lớp 2: khám phá" | "lớp 3: thử thách" | "đồ vật & cảnh";
  paths: string[];
  isCustomAi?: boolean;
}

export interface PlacedVectorItem {
  uid: string;
  label: string;
  paths: string[];
  x: number; // 0..800 canvas space
  y: number; // 0..600 canvas space
  scale: number;
  strokeColor: string;
  fillTint: string;
  source: "autodraw" | "paper_vector";
}

export interface PaperScanOverlay {
  uid: string;
  dataUrl: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ComicPanelData {
  panelKey: "K1" | "K2" | "K3";
  classTitle: string;
  scientificName: string;
  howMachineLearns: string;
  exampleText: string;
  dialogue: string;
  /** Rendered flat snapshot of the drawing canvas (800x600 PNG data URL) for instant preview & export */
  artworkDataUrl: string | null;
  /** Raw freehand raster layer so vectors/scans remain editable above or merged cleanly */
  canvasBackgroundColor: string;
  /** Which of the 3 allowed methods were used in this panel */
  usedMethods: DrawMethod[];
  /** AutoDraw suggestions inserted into this panel (for mandatory AI disclosure) */
  autoDrawNotes: string[];
  /** Hand-drawn paper scan labels recognized in this panel */
  paperScanNotes: string[];
  /** Bubble position inside the panel */
  bubblePosition: "bottom" | "top";
}

export interface PeerReviewState {
  criterionMethod: boolean;
  criterionExample: boolean;
  criterionDialogue: boolean;
  praise: string;
  suggestion: string;
}

export interface StoryProject {
  tabletNumber: string; // "01".."15"
  storyTitle: string;
  mainCharacter: string;
  showScientificNames: boolean;
  layoutId: ComicLayoutId;
  frameStyle: ComicFrameStyleId;
  showDialogueBubbles: boolean;
  panels: [ComicPanelData, ComicPanelData, ComicPanelData];
  peerReview: PeerReviewState;
}
