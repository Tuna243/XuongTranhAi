import {
  AlertTriangle,
  Camera,
  Check,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Upload,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AUTODRAW_CATALOG, AUTODRAW_CATALOG_BY_ID } from "../data/autoDrawLibrary";
import { processHandDrawnPhoto } from "../utils/comicRenderer";

interface RecognitionResult {
  containsRealPersonOrFace: boolean;
  isPaperDrawing: boolean;
  detectedTitle: string;
  description: string;
  bbox: { x: number; y: number; width: number; height: number };
  suggestedCatalogIds: string[];
  vectorPaths: string[];
}

interface PaperCapturePanelProps {
  panelKey: "K1" | "K2" | "K3";
  onInsertPaperImage: (dataUrl: string, label: string) => void;
  onInsertVectorPaths: (paths: string[], label: string) => void;
}

export function PaperCapturePanel({
  panelKey,
  onInsertPaperImage,
  onInsertVectorPaths,
}: PaperCapturePanelProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [rawPhotoUrl, setRawPhotoUrl] = useState<string | null>(null);
  const [cleanCutoutUrl, setCleanCutoutUrl] = useState<string | null>(null);
  const [croppedPaperUrl, setCroppedPaperUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<RecognitionResult | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    setApiError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          "Trình duyệt này chưa hỗ trợ mở camera trực tiếp. Em hãy bấm nút “Chọn ảnh chụp từ máy” bên cạnh nhé."
        );
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => undefined);
        }
      });
    } catch {
      setCameraError(
        "Chưa mở được camera (có thể do chưa cấp quyền hoặc máy không có camera). Em hãy dùng nút “Chọn ảnh chụp từ máy” nhé."
      );
    }
  };

  const analyzePhoto = async (photoDataUrl: string) => {
    setRawPhotoUrl(photoDataUrl);
    setCleanCutoutUrl(null);
    setCroppedPaperUrl(null);
    setResult(null);
    setApiError(null);
    setAnalyzing(true);

    try {
      const response = await fetch("/api/recognize-drawing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: photoDataUrl,
          catalogIds: AUTODRAW_CATALOG.map((item) => item.id),
        }),
      });

      const payload = (await response.json()) as RecognitionResult & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Không thể nhận diện ảnh tranh vẽ tay.");
      }

      setResult(payload);

      if (!payload.containsRealPersonOrFace) {
        const [cutout, cropped] = await Promise.all([
          processHandDrawnPhoto(photoDataUrl, payload.bbox, true),
          processHandDrawnPhoto(photoDataUrl, payload.bbox, false),
        ]);
        setCleanCutoutUrl(cutout);
        setCroppedPaperUrl(cropped);
      }
    } catch (err) {
      setApiError(
        err instanceof Error ? err.message : "Có lỗi khi nhận diện tranh vẽ tay."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCaptureFromCamera = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const canvas = document.createElement("canvas");
    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    stopCamera();
    void analyzePhoto(dataUrl);
  };

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    stopCamera();

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        // Resize large mobile photos down to max 1024px before upload
        const img = new Image();
        img.onload = () => {
          const maxDim = 1024;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          void analyzePhoto(canvas.toDataURL("image/jpeg", 0.9));
        };
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const resetCapture = () => {
    setRawPhotoUrl(null);
    setCleanCutoutUrl(null);
    setCroppedPaperUrl(null);
    setResult(null);
    setApiError(null);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      {/* Safety Rule Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <div>
          <strong className="font-semibold">Quy tắc an toàn khi chụp ({panelKey}):</strong>{" "}
          Vẽ trên giấy A6 rồi đưa camera sát tờ giấy vẽ. Không chụp người thật, khuôn mặt hay bàn tay.
        </div>
      </div>

      {/* Camera / Upload Entry Controls */}
      {!cameraActive && !rawPhotoUrl && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
          <Camera className="h-10 w-10 text-slate-400" />
          <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
            Chụp tranh vẽ tay trên giấy A6
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            Sau khi chụp hoặc chọn ảnh, máy sẽ tự nhận ra em vẽ gì, cắt gọn phần tranh và tách nền giấy trắng để đưa thẳng vào khung truyện.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startCamera}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
            >
              <Camera className="h-4 w-4" />
              Mở camera chụp giấy vẽ
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap"
            >
              <Upload className="h-4 w-4" />
              Chọn ảnh chụp từ máy
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileSelected}
              className="hidden"
            />
          </div>

          {cameraError && (
            <p className="mt-4 max-w-md rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
              {cameraError}
            </p>
          )}
        </div>
      )}

      {/* Live Camera Viewfinder */}
      {cameraActive && (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-2xl border-2 border-slate-900 bg-slate-950">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="aspect-[4/3] w-full object-cover"
            />
            {/* Framing corner guides */}
            <div className="pointer-events-none absolute inset-6 rounded-xl border-2 border-dashed border-white/80" />
            <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-lg bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-white">
              Đặt tờ giấy vẽ nằm gọn trong khung nét đứt
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleCaptureFromCamera}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
            >
              <Camera className="h-4 w-4" />
              Chụp ảnh tranh vẽ
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Đóng camera
            </button>
          </div>
        </div>
      )}

      {/* Analyzing & Recognition Result */}
      {rawPhotoUrl && (
        <div className="space-y-4">
          {analyzing && (
            <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-900">
              <Loader2 className="h-5 w-5 animate-spin text-blue-700" />
              <span>Máy đang nhìn tranh vẽ tay của em để tự nhận diện và tách nền giấy...</span>
            </div>
          )}

          {apiError && (
            <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <span>{apiError}</span>
              </div>
              <button
                type="button"
                onClick={resetCapture}
                className="min-h-[40px] shrink-0 rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                Chụp lại
              </button>
            </div>
          )}

          {result?.containsRealPersonOrFace && (
            <div className="space-y-3 rounded-xl border border-red-300 bg-red-50 p-4">
              <div className="flex items-start gap-2.5 text-sm font-semibold text-red-800">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <span>
                  Máy phát hiện có khuôn mặt hoặc người thật trong ảnh chụp!
                </span>
              </div>
              <p className="text-xs text-red-700">
                Theo quy tắc an toàn bài học, nhóm em không chụp người thật. Hãy hướng camera chỉ vào tờ giấy A6 có hình vẽ rồi chụp lại nhé.
              </p>
              <button
                type="button"
                onClick={resetCapture}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
              >
                <RefreshCw className="h-4 w-4" />
                Chụp lại tờ giấy vẽ
              </button>
            </div>
          )}

          {result && !result.containsRealPersonOrFace && (
            <div className="space-y-4">
              {/* Recognition Summary */}
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 sm:flex-row sm:items-center">
                <div>
                  <div className="text-xs font-semibold text-emerald-700">
                    Máy đã nhận ra tranh vẽ tay của nhóm em
                  </div>
                  <div className="font-display text-lg font-bold text-slate-900">
                    {result.detectedTitle}
                  </div>
                  <p className="text-xs text-slate-700">{result.description}</p>
                </div>
                <button
                  type="button"
                  onClick={resetCapture}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Chụp hình khác
                </button>
              </div>

              {/* Placement Choices */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Option 1: Keep student's authentic drawing with paper removed */}
                {cleanCutoutUrl && (
                  <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        Cách A · Giữ nét vẽ tay của em (tự tách nền giấy)
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Giữ nguyên nét bút chì/bút màu của nhóm, bỏ nền giấy để ghép đẹp vào khung.
                      </p>
                      <div className="mt-3 flex h-44 items-center justify-center rounded-xl border border-slate-200 bg-white p-2">
                        <img
                          src={cleanCutoutUrl}
                          alt={result.detectedTitle}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInsertPaperImage(cleanCutoutUrl, result.detectedTitle)}
                      className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
                    >
                      <Check className="h-4 w-4" />
                      Đưa nét vẽ tay vào {panelKey}
                    </button>
                  </div>
                )}

                {/* Option 2: Keep cropped original paper card OR clean vector */}
                <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      Cách B · Giữ nguyên ảnh cắt gọn tờ giấy vẽ
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Phù hợp khi em tô màu nền kín cả tờ giấy A6.
                    </p>
                    <div className="mt-3 flex h-44 items-center justify-center rounded-xl border border-slate-200 bg-white p-2">
                      <img
                        src={croppedPaperUrl || rawPhotoUrl}
                        alt={`Ảnh cắt gọn ${result.detectedTitle}`}
                        className="max-h-full max-w-full rounded-lg object-contain"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onInsertPaperImage(croppedPaperUrl || rawPhotoUrl, result.detectedTitle)
                    }
                    className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100"
                  >
                    <Check className="h-4 w-4" />
                    Đưa ảnh cắt gọn vào {panelKey}
                  </button>
                </div>
              </div>

              {/* Optional clean vector redraw recognized by machine */}
              {(result.vectorPaths.length > 0 || result.suggestedCatalogIds.length > 0) && (
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                    <span>Hoặc chọn hình nét gọn mà máy nhận ra từ tranh vẽ tay:</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {result.vectorPaths.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onInsertVectorPaths(result.vectorPaths, result.detectedTitle)
                        }
                        className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5 transition-colors hover:border-blue-600 hover:bg-blue-50"
                      >
                        <svg viewBox="0 0 120 120" className="h-14 w-14">
                          {result.vectorPaths.map((d, idx) => (
                            <path
                              key={idx}
                              d={d}
                              fill="none"
                              stroke="#0f172a"
                              strokeWidth="4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          ))}
                        </svg>
                        <span className="max-w-[96px] truncate text-xs font-medium text-slate-800">
                          {result.detectedTitle}
                        </span>
                      </button>
                    )}

                    {result.suggestedCatalogIds.map((id) => {
                      const shape = AUTODRAW_CATALOG_BY_ID[id];
                      if (!shape) return null;
                      return (
                        <button
                          key={shape.id}
                          type="button"
                          onClick={() => onInsertVectorPaths(shape.paths, shape.label)}
                          className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5 transition-colors hover:border-blue-600 hover:bg-blue-50"
                        >
                          <svg viewBox="0 0 120 120" className="h-14 w-14">
                            {shape.paths.map((d, idx) => (
                              <path
                                key={idx}
                                d={d}
                                fill="none"
                                stroke="#0f172a"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            ))}
                          </svg>
                          <span className="max-w-[96px] truncate text-xs font-medium text-slate-800">
                            {shape.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
