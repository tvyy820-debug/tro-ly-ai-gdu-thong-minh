import { useState, useEffect, useRef } from "react";
import { Header } from "./components/Header";
import { FeatureSidebar } from "./components/FeatureSidebar";
import { ChatWorkspace } from "./components/ChatWorkspace";
import {
  DEFAULT_STUDENT_PROFILE,
  STUDY_FEATURES,
} from "./constants/studyFeatures";
import type { ChatMessage, StudentProfile, StudyMode } from "./types/study";

const STUDENT_STORAGE_KEY = "gdu_student_profile_v1";
const CHAT_STORAGE_KEY = "gdu_chat_messages_v1";
const MODE_STORAGE_KEY = "gdu_active_mode_v1";
const SESSION_STORAGE_KEY = "gdu_chat_session_id_v1";

function createSessionId(): string {
  return `gdu-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && existing.trim().length > 0) return existing;
    const created = createSessionId();
    localStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return createSessionId();
  }
}

function loadStudentProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STUDENT_STORAGE_KEY);
    if (!raw) return DEFAULT_STUDENT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<StudentProfile>;
    return {
      name: parsed.name || DEFAULT_STUDENT_PROFILE.name,
      studentId: parsed.studentId || DEFAULT_STUDENT_PROFILE.studentId,
      school: DEFAULT_STUDENT_PROFILE.school,
      course: DEFAULT_STUDENT_PROFILE.course,
      lab: DEFAULT_STUDENT_PROFILE.lab,
    };
  } catch {
    return DEFAULT_STUDENT_PROFILE;
  }
}

function loadMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatMessage[];
    return Array.isArray(parsed) ? parsed.filter((m) => !m.isError) : [];
  } catch {
    return [];
  }
}

function loadActiveMode(): StudyMode {
  try {
    const raw = localStorage.getItem(MODE_STORAGE_KEY) as StudyMode | null;
    if (raw && STUDY_FEATURES.some((f) => f.id === raw)) {
      return raw;
    }
  } catch {
    // ignore
  }
  return "qa";
}

export default function App() {
  const [student, setStudent] = useState<StudentProfile>(loadStudentProfile);
  const [activeMode, setActiveMode] = useState<StudyMode>(loadActiveMode);
  const [messages, setMessages] = useState<ChatMessage[]>(loadMessages);
  const [sessionId, setSessionId] = useState<string>(loadSessionId);
  const [isStreaming, setIsStreaming] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(student));
    } catch {
      // ignore storage quota errors
    }
  }, [student]);

  useEffect(() => {
    try {
      const persistable = messages.filter((m) => !m.isError && m.text.trim().length > 0);
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(MODE_STORAGE_KEY, activeMode);
    } catch {
      // ignore
    }
  }, [activeMode]);

  const activeFeature =
    STUDY_FEATURES.find((f) => f.id === activeMode) ?? STUDY_FEATURES[0];

  const streamConversation = async (
    historyForRequest: ChatMessage[],
    modeForRequest: StudyMode,
    assistantMsgId: string
  ) => {
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          sessionId,
          mode: modeForRequest,
          student,
          messages: historyForRequest
            .filter((m) => !m.isError && m.text.trim().length > 0)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      if (!response.ok) {
        let errText = "Không thể kết nối đến máy chủ Trợ lý AI.";
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson.error) errText = errJson.error;
        } catch {
          // keep default message
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, text: errText, isError: true } : m
          )
        );
        return;
      }

      if (!response.body) {
        throw new Error("Trình duyệt không hỗ trợ đọc luồng phản hồi.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const rawEvent of events) {
          const line = rawEvent
            .split("\n")
            .find((l) => l.startsWith("data: "));
          if (!line) continue;

          try {
            const payload = JSON.parse(line.slice(6)) as {
              type: "delta" | "done" | "error";
              text?: string;
              error?: string;
            };

            if (payload.type === "delta" && payload.text) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, text: m.text + payload.text }
                    : m
                )
              );
            } else if (payload.type === "error") {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        text:
                          payload.error ||
                          "Đã xảy ra lỗi khi tạo câu trả lời.",
                        isError: true,
                      }
                    : m
                )
              );
            }
          } catch {
            // ignore malformed chunk
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId && m.text.trim().length === 0
              ? {
                  ...m,
                  text: "Bạn đã dừng tạo câu trả lời.",
                  isError: true,
                }
              : m
          )
        );
        return;
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                text: "Mất kết nối mạng hoặc máy chủ đang bận. Vui lòng thử gửi lại.",
                isError: true,
              }
            : m
        )
      );
    } finally {
      abortControllerRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleSendMessage = (text: string, overrideMode?: StudyMode) => {
    if (isStreaming) return;
    const effectiveMode = overrideMode ?? activeMode;
    if (overrideMode && overrideMode !== activeMode) {
      setActiveMode(overrideMode);
    }

    const now = Date.now();
    const userMsg: ChatMessage = {
      id: `user-${now}`,
      role: "user",
      text,
      mode: effectiveMode,
      createdAt: now,
    };
    const assistantMsgId = `model-${now + 1}`;
    const placeholderAssistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: "model",
      text: "",
      mode: effectiveMode,
      createdAt: now + 1,
    };

    const nextHistory = [...messages.filter((m) => !m.isError), userMsg];
    setMessages([...nextHistory, placeholderAssistantMsg]);
    void streamConversation(nextHistory, effectiveMode, assistantMsgId);
  };

  const handleStopStreaming = () => {
    abortControllerRef.current?.abort();
  };

  const handleClearChat = () => {
    if (isStreaming) {
      abortControllerRef.current?.abort();
    }
    const previousSessionId = sessionId;
    const nextSessionId = createSessionId();
    setMessages([]);
    setSessionId(nextSessionId);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
      localStorage.setItem(SESSION_STORAGE_KEY, nextSessionId);
    } catch {
      // ignore
    }
    void fetch(`/api/chat/${encodeURIComponent(previousSessionId)}`, {
      method: "DELETE",
    }).catch(() => {});
  };

  const handleRetryLast = () => {
    if (isStreaming) return;
    const cleaned = messages.filter((m) => !m.isError);
    const lastUser = [...cleaned].reverse().find((m) => m.role === "user");
    if (!lastUser) return;

    const assistantMsgId = `model-${Date.now()}`;
    const placeholderAssistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: "model",
      text: "",
      mode: lastUser.mode,
      createdAt: Date.now(),
    };
    setMessages([...cleaned, placeholderAssistantMsg]);
    void streamConversation(cleaned, lastUser.mode, assistantMsgId);
  };

  return (
    <div id="top" className="min-h-screen lg:h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        student={student}
        onUpdateStudent={setStudent}
        onClearChat={handleClearChat}
        hasMessages={messages.length > 0}
      />

      <main className="flex-1 lg:min-h-0 max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-col lg:flex-row gap-4 sm:gap-5">
        <FeatureSidebar
          activeMode={activeMode}
          onSelectMode={setActiveMode}
        />

        <ChatWorkspace
          activeFeature={activeFeature}
          messages={messages}
          isStreaming={isStreaming}
          onSendMessage={handleSendMessage}
          onStopStreaming={handleStopStreaming}
          onClearChat={handleClearChat}
          onRetryLast={handleRetryLast}
        />
      </main>
    </div>
  );
}
