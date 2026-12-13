import { STUDY_FEATURES } from "../constants/studyFeatures";
import type { StudyMode } from "../types/study";
import { FeatureIcon } from "./FeatureIcon";

interface FeatureSidebarProps {
  activeMode: StudyMode;
  onSelectMode: (mode: StudyMode) => void;
}

export function FeatureSidebar({ activeMode, onSelectMode }: FeatureSidebarProps) {
  return (
    <aside
      id="chuc-nang"
      aria-label="Chức năng học tập"
      className="w-full lg:w-72 xl:w-80 shrink-0 flex flex-col gap-4"
    >
      {/* Mobile & Tablet Horizontal / Grid Selector */}
      <div className="lg:hidden bg-white border border-slate-200 rounded-xl p-3">
        <div className="text-xs font-semibold text-slate-500 mb-2.5 px-1">
          Chọn chức năng hỗ trợ
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {STUDY_FEATURES.map((feature) => {
            const isActive = feature.id === activeMode;
            return (
              <button
                key={feature.id}
                type="button"
                onClick={() => onSelectMode(feature.id)}
                className={`min-h-[44px] px-3 py-2 rounded-lg text-left transition-colors flex items-center gap-2 text-xs font-semibold cursor-pointer ${
                  isActive
                    ? "bg-blue-700 text-white"
                    : "bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-800 border border-slate-200"
                }`}
              >
                <FeatureIcon
                  mode={feature.id}
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-white" : "text-blue-700"
                  }`}
                />
                <span className="truncate">{feature.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden h-full">
        <div className="px-4 py-3.5 border-b border-slate-100">
          <h2 className="font-display font-bold text-sm text-slate-900">
            Chức năng học tập
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn chế độ phù hợp với nhu cầu của bạn
          </p>
        </div>

        <nav className="p-2.5 flex-1 overflow-y-auto custom-scrollbar space-y-1.5">
          {STUDY_FEATURES.map((feature) => {
            const isActive = feature.id === activeMode;
            return (
              <button
                key={feature.id}
                type="button"
                onClick={() => onSelectMode(feature.id)}
                className={`w-full text-left px-3.5 py-3 rounded-lg transition-colors flex items-start gap-3 cursor-pointer ${
                  isActive
                    ? "bg-blue-700 text-white"
                    : "bg-white text-slate-800 hover:bg-blue-50/80 border border-transparent hover:border-blue-100"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "bg-blue-50 text-blue-700"
                  }`}
                >
                  <FeatureIcon mode={feature.id} className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold leading-snug">
                    {feature.title}
                  </div>
                  <div
                    className={`text-xs mt-1 leading-relaxed ${
                      isActive ? "text-blue-100" : "text-slate-500"
                    }`}
                  >
                    {feature.description}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Pedagogical Principles Summary */}
        <div className="p-4 bg-blue-50/60 border-t border-slate-200 text-xs text-slate-600 space-y-1.5">
          <div className="font-semibold text-blue-900">
            Nguyên tắc phản hồi của Trợ lý AI
          </div>
          <ul className="space-y-1 text-slate-600 leading-relaxed">
            <li>· Giao tiếp 100% tiếng Việt, chuẩn xác, dễ hiểu.</li>
            <li>· Giải thích từng bước rõ ràng khi làm bài tập.</li>
            <li>· Luôn đính kèm ví dụ thực tế minh họa.</li>
            <li>· Không tự bịa đặt khi thiếu dữ liệu hoặc chưa rõ.</li>
          </ul>
        </div>
      </div>
    </aside>
  );
}
