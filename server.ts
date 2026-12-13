import express from "express";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI, type Chat, type Content } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type StudyMode = "qa" | "exercise" | "summary" | "quiz" | "plan" | "exam";

interface ChatMessageInput {
  role: "user" | "model";
  text: string;
}

interface StudentContext {
  name?: string;
  studentId?: string;
  school?: string;
  course?: string;
  lab?: string;
}

interface SessionEntry {
  chat: Chat;
  mode: StudyMode;
  studentSignature: string;
  turnCount: number;
  updatedAt: number;
}

const MODE_LABELS: Record<StudyMode, string> = {
  qa: "Hỏi đáp kiến thức các môn học",
  exercise: "Giải bài tập từng bước",
  summary: "Tóm tắt tài liệu / bài giảng",
  quiz: "Tạo câu hỏi trắc nghiệm",
  plan: "Lập kế hoạch học tập",
  exam: "Hỗ trợ ôn thi",
};

const MODE_INSTRUCTIONS: Record<StudyMode, string> = {
  qa: `CHẾ ĐỘ HIỆN TẠI: HỎI ĐÁP KIẾN THỨC CÁC MÔN HỌC.
- Trả lời chính xác, đi thẳng vào trọng tâm câu hỏi bằng ngôn ngữ sư phạm dễ hiểu.
- Cấu trúc rõ ràng: (1) Định nghĩa / Khái niệm cốt lõi, (2) Giải thích chi tiết cơ chế hoặc bản chất, (3) Ví dụ thực tế minh họa, (4) Điểm cần ghi nhớ.
- Nếu sinh viên yêu cầu soạn email gửi giảng viên, hãy cung cấp mẫu email chuyên nghiệp gồm Tiêu đề, Lời chào, Nội dung chính rõ ràng và Lời kết có thông tin sinh viên.`,

  exercise: `CHẾ ĐỘ HIỆN TẠI: GIẢI BÀI TẬP TỪNG BƯỚC.
- Không được nhảy cóc kết quả. Bắt buộc trình bày rõ:
  - Phân tích đề bài & Dữ kiện đã cho.
  - Công thức / Kiến thức áp dụng.
  - Lời giải chi tiết từng bước (Bước 1, Bước 2, Bước 3...).
  - Kết luận đáp số cuối cùng.
  - Một ví dụ thực tế hoặc bài tương tự ngắn để sinh viên nắm vững cách làm.
- Nếu đề bài thiếu dữ kiện hoặc mờ thông số, hãy chỉ rõ dữ kiện còn thiếu và đề nghị sinh viên bổ sung thay vì tự bịa số liệu.`,

  summary: `CHẾ ĐỘ HIỆN TẠI: TÓM TẮT TÀI LIỆU / BÀI GIẢNG.
- Chuyển hóa nội dung sinh viên cung cấp thành bản tóm tắt khoa học, dễ ôn tập:
  - Ý chính cốt lõi (gạch đầu dòng súc tích).
  - Bảng so sánh hoặc phân loại (nếu nội dung có nhiều khái niệm).
  - Thuật ngữ / Từ khóa quan trọng cần nhớ.
  - Ví dụ thực tế liên hệ với nội dung vừa tóm tắt.
- Nếu sinh viên chưa dán nội dung bài giảng cụ thể, hãy gợi ý họ dán đoạn văn bản/slide hoặc nêu tên chương/chủ đề để tóm tắt chính xác, không tự bịa chi tiết không có trong tài liệu.`,

  quiz: `CHẾ ĐỘ HIỆN TẠI: TẠO CÂU HỎI TRẮC NGHIỆM.
- Tạo bộ câu hỏi trắc nghiệm bám sát chủ đề hoặc tài liệu sinh viên yêu cầu (mặc định 5 câu nếu sinh viên không ghi rõ số lượng, từ mức độ Nhận biết -> Thông hiểu -> Vận dụng).
- Mỗi câu gồm 4 phương án A, B, C, D rõ ràng, chỉ có 1 đáp án đúng.
- Đặt phần "Đáp án & Giải thích chi tiết" ở cuối (tách biệt bên dưới câu hỏi) để sinh viên tự thử sức trước khi xem đáp án, kèm ví dụ thực tế minh họa cho các câu vận dụng.`,

  plan: `CHẾ ĐỘ HIỆN TẠI: LẬP KẾ HOẠCH HỌC TẬP.
- Xây dựng lộ trình học tập thực tế, khả thi theo khung thời gian và mục tiêu của sinh viên.
- Trình bày bằng bảng Markdown phân bổ theo ngày/tuần (Thời gian | Nội dung trọng tâm | Hoạt động cụ thể | Kết quả đầu ra).
- Đề xuất phương pháp học hiệu quả phù hợp (như Pomodoro, Active Recall, Spaced Repetition) kèm ví dụ một buổi tự học mẫu cụ thể.`,

  exam: `CHẾ ĐỘ HIỆN TẠI: HỖ TRỢ ÔN THI.
- Tổng hợp hệ thống kiến thức trọng tâm dễ ra thi theo từng chủ đề.
- Chỉ ra các dạng bài/câu hỏi thường gặp, những lỗi sai hoặc "bẫy" sinh viên hay mắc phải khi làm bài thi.
- Đưa ra mẹo ghi nhớ nhanh và ví dụ thực tế minh họa cho từng phần trọng tâm.`,
};

const MODE_USER_HINTS: Record<StudyMode, string> = {
  qa: "Trả lời ngắn gọn, dễ hiểu, chính xác, đúng trọng tâm và có ví dụ thực tế (nếu là yêu cầu soạn email, trình bày mẫu email lịch sự chuẩn môi trường đại học).",
  exercise: "Phân tích dữ kiện và giải chi tiết từng bước từ đầu đến kết quả cuối cùng, kèm ví dụ minh họa.",
  summary: "Tóm tắt thành các ý chính súc tích, từ khóa trọng tâm và bảng so sánh nếu phù hợp.",
  quiz: "Tạo câu hỏi trắc nghiệm 4 phương án A, B, C, D kèm phần đáp án và giải thích ở cuối.",
  plan: "Lập bảng kế hoạch học tập chi tiết theo từng giai đoạn/ngày và gợi ý phương pháp học phù hợp.",
  exam: "Tổng hợp kiến thức trọng tâm cần ôn thi, lưu ý lỗi sai thường gặp và mẹo ghi nhớ.",
};

function buildSystemInstruction(mode: StudyMode, student?: StudentContext): string {
  const safeName = student?.name?.trim() || "[HỌ TÊN CỦA TÔI]";
  const safeId = student?.studentId?.trim() || "[MSSV CỦA TÔI]";
  const safeCourse = student?.course?.trim() || "Nhập môn Công nghệ số và Trí tuệ nhân tạo";
  const safeLab = student?.lab?.trim() || "LAB 7";

  return `Bạn là trợ lý AI học tập dành cho sinh viên Đại học Gia Định. Trả lời bằng tiếng Việt, dễ hiểu, chính xác, đúng trọng tâm. Hỗ trợ giải bài tập, tóm tắt bài giảng, lập kế hoạch học tập và soạn email.

THÔNG TIN NGỮ CẢNH SINH VIÊN:
- Sinh viên: ${safeName} (MSSV: ${safeId})
- Trường: Đại học Gia Định (GDU)
- Học phần: ${safeCourse} (${safeLab})

NGUYÊN TẮC BẮT BUỘC:
1. Giao tiếp hoàn toàn bằng tiếng Việt chuẩn mực, thân thiện, tôn trọng và mang tính sư phạm đại học.
2. Trả lời dễ hiểu, chính xác, mạch lạc và đi đúng trọng tâm câu hỏi. Sử dụng Markdown rõ ràng (tiêu đề, danh sách, bảng biểu, khối mã nếu liên quan lập trình).
3. Khi giải bài tập hoặc hướng dẫn thực hành, luôn giải thích từng bước rõ ràng.
4. Khi soạn email gửi giảng viên hoặc phòng ban, luôn viết đầy đủ: Tiêu đề email (Subject), Lời chào trân trọng, Lý do/Nội dung ngắn gọn lịch sự, Lời cảm ơn và Chữ ký gồm Họ tên, MSSV, Lớp/Học phần.
5. Luôn đưa ra ví dụ thực tế gần gũi khi giải thích khái niệm hoặc phương pháp học.
6. TRUNG THỰC TUYỆT ĐỐI — KHÔNG TỰ TẠO THÔNG TIN KHI KHÔNG BIẾT ĐÁP ÁN:
   - Nếu câu hỏi yêu cầu thông tin nội bộ chưa được cung cấp (điểm số, lịch thi riêng, nội dung bài giảng chưa được dán vào) hoặc kiến thức không chắc chắn 100%, tuyệt đối không tự bịa đặt. Hãy nêu rõ phần thông tin còn thiếu và đề nghị sinh viên cung cấp thêm hoặc đối chiếu với giảng viên/cổng thông tin Đại học Gia Định.

${MODE_INSTRUCTIONS[mode]}`;
}

function buildUserPrompt(rawText: string, mode: StudyMode): string {
  const trimmed = rawText.trim().slice(0, 12000);
  const lower = trimmed.toLowerCase();

  if (lower.includes("email") || lower.includes("thư gửi giảng viên")) {
    return `[Yêu cầu soạn email học thuật]\nSinh viên yêu cầu: ${trimmed}\n\nHãy soạn mẫu email hoàn chỉnh, lịch sự, đúng chuẩn giao tiếp đại học (gồm Tiêu đề, Lời chào, Nội dung chính, Lời cảm ơn và phần chữ ký để sinh viên điền/sử dụng ngay), kèm lưu ý nhỏ nếu cần bổ sung thông tin cụ thể.`;
  }

  return `[Chế độ hỗ trợ: ${MODE_LABELS[mode]}]\nYêu cầu của sinh viên: ${trimmed}\n\nLưu ý trình bày: ${MODE_USER_HINTS[mode]}`;
}

const VALID_MODES = new Set<StudyMode>(["qa", "exercise", "summary", "quiz", "plan", "exam"]);
const SESSION_TTL_MS = 1000 * 60 * 60 * 4; // 4 hours
const MAX_SESSIONS = 200;

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: "2mb" }));

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";
  const rawEnvModel = process.env.GEMINI_MODEL?.trim();
  const geminiModel = rawEnvModel
    ? rawEnvModel.replace(/^models\//, "")
    : DEFAULT_GEMINI_MODEL;
  const temperature = 0.2;

  const ai = apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      })
    : null;

  const chatSessions = new Map<string, SessionEntry>();

  const cleanupSessions = () => {
    const now = Date.now();
    for (const [id, entry] of chatSessions.entries()) {
      if (now - entry.updatedAt > SESSION_TTL_MS) {
        chatSessions.delete(id);
      }
    }
    if (chatSessions.size > MAX_SESSIONS) {
      const oldest = [...chatSessions.entries()].sort((a, b) => a[1].updatedAt - b[1].updatedAt);
      for (let i = 0; i < oldest.length - MAX_SESSIONS; i++) {
        chatSessions.delete(oldest[i][0]);
      }
    }
  };

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", model: geminiModel });
  });

  app.delete("/api/chat/:sessionId", (req, res) => {
    const sessionId = req.params.sessionId?.trim();
    if (sessionId) {
      chatSessions.delete(sessionId);
    }
    res.json({ cleared: true });
  });

  app.post("/api/chat", async (req, res) => {
    if (!ai) {
      res.status(500).json({
        error:
          "Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập biến môi trường GEMINI_API_KEY trong mục Settings > Secrets.",
      });
      return;
    }

    const body = req.body as {
      sessionId?: string;
      messages?: ChatMessageInput[];
      mode?: string;
      student?: StudentContext;
    };

    const rawMode =
      typeof body?.mode === "string" && VALID_MODES.has(body.mode as StudyMode)
        ? (body.mode as StudyMode)
        : "qa";

    const sessionId =
      typeof body?.sessionId === "string" && body.sessionId.trim().length > 0
        ? body.sessionId.trim().slice(0, 100)
        : "default-session";

    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
    const cleanedMessages = rawMessages
      .filter(
        (m): m is ChatMessageInput =>
          Boolean(m) &&
          (m.role === "user" || m.role === "model") &&
          typeof m.text === "string" &&
          m.text.trim().length > 0
      )
      .slice(-24);

    if (
      cleanedMessages.length === 0 ||
      cleanedMessages[cleanedMessages.length - 1].role !== "user"
    ) {
      res.status(400).json({
        error: "Vui lòng nhập câu hỏi hoặc nội dung hợp lệ trước khi gửi.",
      });
      return;
    }

    const previousMessages = cleanedMessages.slice(0, -1);
    const latestMessage = cleanedMessages[cleanedMessages.length - 1];
    const userPrompt = buildUserPrompt(latestMessage.text, rawMode);
    const systemInstruction = buildSystemInstruction(rawMode, body?.student);
    const studentSignature = JSON.stringify({
      name: body?.student?.name ?? "",
      studentId: body?.student?.studentId ?? "",
      course: body?.student?.course ?? "",
      lab: body?.student?.lab ?? "",
    });

    const isGemini4Series = geminiModel.startsWith("gemini-4-");
    const chatConfig = {
      systemInstruction,
      ...(isGemini4Series ? {} : { temperature }),
    };

    cleanupSessions();

    let sessionEntry = chatSessions.get(sessionId);
    const canReuseSession =
      Boolean(sessionEntry) &&
      sessionEntry!.mode === rawMode &&
      sessionEntry!.studentSignature === studentSignature &&
      sessionEntry!.turnCount === previousMessages.length;

    if (!canReuseSession) {
      const history: Content[] = previousMessages.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.text.slice(0, 12000) }],
      }));

      const chat = ai.chats.create({
        model: geminiModel,
        history,
        config: chatConfig,
      });

      sessionEntry = {
        chat,
        mode: rawMode,
        studentSignature,
        turnCount: previousMessages.length,
        updatedAt: Date.now(),
      };
      chatSessions.set(sessionId, sessionEntry);
    }

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const sendEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const streamResponse = await sessionEntry!.chat.sendMessageStream({
        message: userPrompt,
      });

      let fullReply = "";
      for await (const chunk of streamResponse) {
        const text = chunk.text;
        if (text) {
          fullReply += text;
          sendEvent({ type: "delta", text });
        }
      }

      if (fullReply.trim().length > 0) {
        sessionEntry!.turnCount += 2;
        sessionEntry!.updatedAt = Date.now();
      } else {
        chatSessions.delete(sessionId);
      }

      sendEvent({ type: "done" });
      res.end();
    } catch (err: unknown) {
      chatSessions.delete(sessionId);
      console.error("Gemini API error:", err);
      const message =
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi kết nối đến dịch vụ AI.";

      let userFriendlyError =
        "Không thể nhận phản hồi từ trợ lý AI lúc này. Vui lòng thử lại sau.";
      if (
        message.includes("API_KEY_INVALID") ||
        message.includes("PERMISSION_DENIED") ||
        message.includes("403")
      ) {
        userFriendlyError =
          "Khóa API Gemini không hợp lệ hoặc thiếu quyền truy cập. Vui lòng kiểm tra lại GEMINI_API_KEY trong Settings > Secrets.";
      } else if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
        userFriendlyError =
          "Hệ thống AI đang tạm quá tải hạn mức yêu cầu. Vui lòng đợi vài giây rồi thử lại.";
      } else if (message.includes("NOT_FOUND") || message.includes("404")) {
        userFriendlyError = `Không tìm thấy mô hình Gemini "${geminiModel}". Vui lòng kiểm tra lại cấu hình biến môi trường GEMINI_MODEL.`;
      }

      sendEvent({ type: "error", error: userFriendlyError });
      res.end();
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("/{*path}", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${port} (model: ${geminiModel})`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
