import { useState, useRef, useEffect } from "react";
import {
  Send,
  Bot,
  User,
  Copy,
  Check,
  Square,
  AlertCircle,
  RotateCcw,
  ArrowUpRight,
} from "lucide-react";
import type { ChatMessage, StudyFeature, StudyMode } from "../types/study";
import { QUICK_SUGGESTIONS, STUDY_FEATURES } from "../constants/studyFeatures";
import { FeatureIcon } from "./FeatureIcon";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface ChatWorkspaceProps {
  activeFeature: StudyFeature;
  messages: ChatMessage[];
  isStreaming: boolean;
  onSendMessage: (text: string, overrideMode?: StudyMode) => void;
  onStopStreaming: () => void;
  onClearChat: () => void;
  onRetryLast: () => void;
}

export function ChatWorkspace({
  activeFeature,
  messages,
  isStreaming,
  onSendMessage,
  onStopStreaming,
  onClearChat,
  onRetryLast,
}: ChatWorkspaceProps) {
  const [input, setInput] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  useEffect(() => {
    setConfirmClear(false);
  }, [messages.length]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    onSendMessage(trimmed);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const getModeLabel = (modeId: string) => {
    return STUDY_FEATURES.find((f) => f.id === modeId)?.shortTitle ?? "Hỏi đáp";
  };

  return (
    <section
      id="khung-tro-chuyen"
      aria-label="Khung trò chuyện với Trợ lý AI"
      className="flex-1 min-w-0 flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden min-h-[540px] lg:min-h-0"
    >
      {/* Active Mode Header Bar */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <FeatureIcon mode={activeFeature.id} className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
              {activeFeature.title}
            </h1>
            <p className="text-xs text-slate-500 truncate">
              {activeFeature.description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {messages.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              disabled={isStreaming}
              className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cuộc trò chuyện mới</span>
            </button>
          )}

          {confirmClear && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClearChat();
                  setConfirmClear(false);
                }}
                className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Xác nhận xóa
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Hủy
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable Messages Viewport */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 sm:px-6 py-5 bg-slate-50/60">
        {messages.length === 0 ? (
          <div className="max-w-2xl mx-auto py-4 sm:py-8">
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
                  <FeatureIcon mode={activeFeature.id} className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 text-balance">
                    {activeFeature.title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Trợ lý AI Học Tập Thông Minh · Đại học Gia Định
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                {activeFeature.welcomeText}
              </p>

              <div className="border-t border-slate-100 pt-4">
                <div className="text-xs font-semibold text-slate-500 mb-3">
                  Gợi ý câu hỏi mẫu để bắt đầu nhanh
                </div>
                <div className="space-y-2">
                  {activeFeature.samplePrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => onSendMessage(prompt)}
                      className="w-full min-h-[44px] text-left px-4 py-2.5 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-sm text-slate-700 hover:text-blue-900 transition-colors flex items-center justify-between gap-3 group cursor-pointer"
                    >
                      <span className="leading-snug">{prompt}</span>
                      <ArrowUpRight
                        className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0 transition-colors"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-5">
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              const isLastModel = !isUser && idx === messages.length - 1;
              const isEmptyStreaming = isLastModel && isStreaming && msg.text.length === 0;

              if (isUser) {
                return (
                  <div key={msg.id} className="flex justify-end gap-3">
                    <div className="max-w-[85%] sm:max-w-[78%] flex flex-col items-end">
                      <div className="text-[11px] font-medium text-slate-500 mb-1 px-1">
                        Bạn · {getModeLabel(msg.mode)}
                      </div>
                      <div className="bg-blue-700 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words">
                        {msg.text}
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center shrink-0 mt-5">
                      <User className="w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0 mt-5">
                    <Bot className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0 max-w-[92%] sm:max-w-[88%]">
                    <div className="text-[11px] font-medium text-slate-500 mb-1 px-1">
                      Trợ lý AI · {getModeLabel(msg.mode)}
                    </div>

                    {msg.isError ? (
                      <div className="bg-red-50 border border-red-200 rounded-2xl rounded-tl-sm px-4 py-3.5 text-sm text-red-800 space-y-2.5">
                        <div className="flex items-start gap-2.5">
                          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{msg.text}</span>
                        </div>
                        <button
                          type="button"
                          onClick={onRetryLast}
                          className="min-h-[36px] px-3 py-1 text-xs font-semibold text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-100/60 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Thử gửi lại</span>
                        </button>
                      </div>
                    ) : isEmptyStreaming ? (
                      <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-5 py-4 text-sm text-blue-800 font-medium flex items-center gap-2.5">
                        <span className="inline-block w-4 h-4 border-2 border-blue-700 border-t-transparent rounded-full animate-spin shrink-0" aria-hidden="true" />
                        <span>Trợ lý AI đang trả lời...</span>
                      </div>
                    ) : (
                      <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-5 py-4">
                        <MarkdownRenderer content={msg.text} />

                        {!isStreaming && msg.text.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.text)}
                              className="min-h-[34px] px-2.5 py-1 text-xs font-medium text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-md inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                                  <span className="text-emerald-700">Đã sao chép</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Sao chép câu trả lời</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Chat Input Composer + 3 Quick Suggestions */}
      <div className="p-3 sm:p-4 bg-white border-t border-slate-200 shrink-0">
        <div className="max-w-3xl mx-auto">
          {isStreaming && (
            <div className="mb-2 px-1 flex items-center gap-2 text-xs font-medium text-blue-700">
              <span className="inline-block w-3.5 h-3.5 border-2 border-blue-700 border-t-transparent rounded-full animate-spin shrink-0" aria-hidden="true" />
              <span>Trợ lý AI đang trả lời...</span>
            </div>
          )}

          {/* 3 Câu hỏi gợi ý nhanh */}
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 mr-1 whitespace-nowrap">
              Gợi ý nhanh:
            </span>
            {QUICK_SUGGESTIONS.map((item) => (
              <button
                key={item.text}
                type="button"
                disabled={isStreaming}
                onClick={() => onSendMessage(item.text, item.targetMode)}
                className="min-h-[34px] px-3 py-1 text-xs font-medium text-blue-800 bg-blue-50/80 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                {item.text}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="flex items-end gap-2.5 bg-slate-50 border border-slate-300 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 rounded-xl p-2 transition-all">
              <label htmlFor="chat-input" className="sr-only">
                Nhập câu hỏi hoặc yêu cầu học tập
              </label>
              <textarea
                id="chat-input"
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={activeFeature.placeholder}
                disabled={isStreaming}
                className="flex-1 bg-transparent px-2.5 py-2 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none resize-none max-h-40 min-h-[44px] leading-snug disabled:opacity-60"
              />

              {isStreaming ? (
                <button
                  type="button"
                  onClick={onStopStreaming}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Dừng</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="min-h-[44px] px-4 sm:px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Gửi</span>
                </button>
              )}
            </div>
            <div className="mt-1.5 px-1 flex items-center justify-between text-[11px] text-slate-500">
              <span>Nhấn Enter để gửi · Shift + Enter để xuống dòng</span>
              <span className="hidden sm:inline">
                Chế độ: {activeFeature.shortTitle}
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
