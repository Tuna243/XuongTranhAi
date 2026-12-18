import { Check, X } from "lucide-react";
import { SAMPLE_STORY_MANA } from "../data/lessonData";

interface SampleStoryModalProps {
  open: boolean;
  onClose: () => void;
}

function SampleIllustration({ index }: { index: number }) {
  if (index === 0) {
    // Khung 1: Huấn luyện viên chỉ từng động tác bơi cho Mana
    return (
      <svg viewBox="0 0 280 170" className="h-40 w-full rounded-xl bg-sky-50">
        {/* Water waves */}
        <path
          d="M0 132 Q35 120 70 132 T140 132 T210 132 T280 132 L280 170 L0 170 Z"
          fill="#bae6fd"
        />
        <path
          d="M0 144 Q35 134 70 144 T140 144 T210 144 T280 144"
          fill="none"
          stroke="#0284c7"
          strokeWidth="2.5"
        />
        {/* Coach on poolside */}
        <rect x="14" y="106" width="84" height="28" rx="4" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
        <circle cx="52" cy="54" r="14" fill="#fde68a" stroke="#0f172a" strokeWidth="2.5" />
        <path d="M38 72 L66 72 L70 106 L34 106 Z" fill="#0284c7" stroke="#0f172a" strokeWidth="2.5" />
        {/* Coach pointing */}
        <path d="M66 80 L108 66" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        {/* Tag card "ĐÚNG" */}
        <rect x="94" y="24" width="68" height="28" rx="6" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
        <text x="128" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0284c7">
          MẪU ĐÚNG
        </text>
        {/* Mana swimming */}
        <circle cx="192" cy="108" r="14" fill="#fed7aa" stroke="#0f172a" strokeWidth="2.5" />
        <path d="M166 126 Q192 118 226 124" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M178 122 L156 106" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (index === 1) {
    // Khung 2: Mana tự xem nhiều người bơi và gom điểm giống nhau
    return (
      <svg viewBox="0 0 280 170" className="h-40 w-full rounded-xl bg-emerald-50">
        {/* Two grouped ovals representing unsupervised clustering */}
        <ellipse cx="80" cy="76" rx="58" ry="44" fill="#ffffff" stroke="#059669" strokeWidth="2" strokeDasharray="5 4" />
        <ellipse cx="204" cy="76" rx="58" ry="44" fill="#ffffff" stroke="#059669" strokeWidth="2" strokeDasharray="5 4" />
        {/* Swimmers style A */}
        <circle cx="62" cy="64" r="9" fill="#a7f3d0" stroke="#0f172a" strokeWidth="2" />
        <path d="M46 82 Q62 72 78 82" stroke="#059669" strokeWidth="3" fill="none" />
        <circle cx="98" cy="84" r="9" fill="#a7f3d0" stroke="#0f172a" strokeWidth="2" />
        <path d="M82 100 Q98 90 114 100" stroke="#059669" strokeWidth="3" fill="none" />
        {/* Swimmers style B */}
        <circle cx="188" cy="66" r="9" fill="#fde68a" stroke="#0f172a" strokeWidth="2" />
        <path d="M174 82 L204 82" stroke="#0f172a" strokeWidth="3" />
        <circle cx="222" cy="86" r="9" fill="#fde68a" stroke="#0f172a" strokeWidth="2" />
        <path d="M208 100 L236 100" stroke="#0f172a" strokeWidth="3" />
        {/* Mana observing with magnifying glass */}
        <circle cx="140" cy="142" r="14" fill="#fed7aa" stroke="#0f172a" strokeWidth="2.5" />
        <circle cx="164" cy="130" r="10" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
        <line x1="171" y1="138" x2="182" y2="149" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  // Khung 3: Mana tự thử — chìm đổi cách, nổi giữ cách đó
  return (
    <svg viewBox="0 0 280 170" className="h-40 w-full rounded-xl bg-amber-50">
      <path
        d="M0 112 Q35 102 70 112 T140 112 T210 112 T280 112 L280 170 L0 170 Z"
        fill="#fde68a"
      />
      {/* Left attempt: sank (-1) */}
      <circle cx="72" cy="134" r="12" fill="#fed7aa" stroke="#0f172a" strokeWidth="2" />
      <text x="72" y="88" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dc2626">
        Chìm (-1)
      </text>
      <path d="M72 95 L72 114" stroke="#dc2626" strokeWidth="2.5" />
      {/* Arrow to right */}
      <path d="M112 96 L154 96" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M146 90 L156 96 L146 102" fill="none" stroke="#0f172a" strokeWidth="2.5" />
      {/* Right attempt: floating (+1 star) */}
      <circle cx="204" cy="104" r="13" fill="#fed7aa" stroke="#0f172a" strokeWidth="2.5" />
      <path d="M178 118 Q204 112 232 118" stroke="#0f172a" strokeWidth="3.5" fill="none" />
      <text x="204" y="64" textAnchor="middle" fontSize="12" fontWeight="700" fill="#059669">
        Nổi (+1 ★)
      </text>
    </svg>
  );
}

export function SampleStoryModal({ open, onClose }: SampleStoryModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-story-title"
    >
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Hoạt động 1 · Truyện mẫu tham khảo
            </p>
            <h2
              id="sample-story-title"
              className="font-display text-2xl font-bold text-slate-900"
            >
              {SAMPLE_STORY_MANA.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{SAMPLE_STORY_MANA.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            aria-label="Đóng truyện mẫu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3 Sample Panels */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {SAMPLE_STORY_MANA.panels.map((p, idx) => (
            <div
              key={p.key}
              className="flex flex-col justify-between rounded-xl border-2 border-slate-900 bg-white p-3.5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span style={{ color: p.accentHex }}>
                    {p.key} · {p.classTitle}
                  </span>
                  <span className="font-medium text-slate-400">{p.scientificName}</span>
                </div>
                <SampleIllustration index={idx} />
                <p className="text-xs text-slate-600">{p.sceneDescription}</p>
              </div>
              <div className="mt-3 rounded-xl border border-slate-900 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900">
                “{p.dialogue}”
              </div>
            </div>
          ))}
        </div>

        {/* Criteria checklist */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Tiêu chí một truyện tranh 3 khung tốt
          </h3>
          <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SAMPLE_STORY_MANA.criteria.map((c) => (
              <li key={c} className="flex items-start gap-2 text-xs text-slate-700">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl bg-blue-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
          >
            Đã hiểu, quay lại làm truyện
          </button>
        </div>
      </div>
    </div>
  );
}
