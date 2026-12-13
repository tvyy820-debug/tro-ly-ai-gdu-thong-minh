# TRỢ LÝ AI HỌC TẬP THÔNG MINH — ĐẠI HỌC GIA ĐỊNH

## 1. Overview (Tổng quan dự án)

**TRỢ LÝ AI HỌC TẬP THÔNG MINH** là ứng dụng web trợ lý học tập ứng dụng trí tuệ nhân tạo (Google Gemini API), được xây dựng phục vụ sinh viên Trường Đại học Gia Định (GDU) trong học phần **Nhập môn Công nghệ số và Trí tuệ nhân tạo** (từ bài thực hành LAB 7 đến nâng cấp hoàn chỉnh tại LAB 8).

Ứng dụng hoạt động theo mô hình **Chatbot hội thoại đa lượt (Multi-turn Chatbot)**, giao tiếp hoàn toàn bằng tiếng Việt, hỗ trợ giải đáp kiến thức môn học, giải bài tập từng bước, tóm tắt bài giảng/tài liệu, tạo câu hỏi trắc nghiệm, lập kế hoạch học tập, hỗ trợ ôn thi và soạn email gửi giảng viên. Mọi lời gọi Gemini API đều được xử lý an toàn ở phía máy chủ thông qua Express và SDK `@google/genai`.

---

## 2. Target Audience (Đối tượng sử dụng)

- **Sinh viên Trường Đại học Gia Định (GDU):** Đặc biệt là sinh viên đang theo học học phần *Nhập môn Công nghệ số và Trí tuệ nhân tạo* cũng như các môn học đại cương và chuyên ngành khác cần công cụ hỗ trợ học tập, ôn thi và soạn thảo văn bản học thuật.
- **Giảng viên và Trợ giảng:** Sử dụng để tham khảo, đánh giá bài thực hành LAB 7 – LAB 8 hoặc minh họa cách tích hợp mô hình ngôn ngữ lớn (LLM) an toàn phía máy chủ trong ứng dụng web.
- **Người tự học:** Sinh viên có nhu cầu hệ thống hóa kiến thức, tự luyện trắc nghiệm và xây dựng thời gian biểu tự học cá nhân.

---

## 3. Key Features (Các chức năng chính)

### Chatbot hội thoại đa lượt (Multi-turn Chatbot)
- Tích hợp `ai.chats.create()` và `sendMessageStream()` từ `@google/genai` để ghi nhớ ngữ cảnh cuộc trò chuyện xuyên suốt phiên làm việc hiện tại.
- Giao diện bong bóng chat trực quan: tin nhắn người dùng hiển thị bên phải, phản hồi của Trợ lý AI hiển thị bên trái.
- Hiển thị trạng thái **`Trợ lý AI đang trả lời...`** trong quá trình xử lý và phát luồng phản hồi (SSE Streaming).
- Hỗ trợ hiển thị Markdown đầy đủ (tiêu đề, danh sách từng bước, bảng biểu, khối mã nguồn), kèm các thao tác **Sao chép câu trả lời**, **Dừng** khi đang trả lời, **Thử gửi lại** khi gặp sự cố mạng và **Cuộc trò chuyện mới** để xóa lịch sử hội thoại cũ.

### 6 chế độ hỗ trợ học tập chuyên biệt
1. **Hỏi đáp kiến thức các môn học:** Giải thích khái niệm dễ hiểu, chính xác, đúng trọng tâm kèm ví dụ thực tế (hỗ trợ cả yêu cầu soạn email học thuật).
2. **Giải bài tập từng bước:** Phân tích đề bài, nêu công thức/kiến thức áp dụng và trình bày lời giải chi tiết theo từng bước.
3. **Tóm tắt tài liệu:** Chắt lọc ý chính, từ khóa trọng tâm và lập bảng so sánh từ nội dung tài liệu hoặc bài giảng.
4. **Tạo câu hỏi trắc nghiệm:** Tạo bộ câu hỏi trắc nghiệm 4 phương án (`A`, `B`, `C`, `D`) kèm phần đáp án và giải thích chi tiết ở cuối.
5. **Lập kế hoạch học tập:** Xây dựng lộ trình học tập theo ngày/tuần dạng bảng và đề xuất phương pháp tự học phù hợp.
6. **Hỗ trợ ôn thi:** Tổng hợp trọng tâm kiến thức, lưu ý các lỗi thường gặp và mẹo ghi nhớ nhanh.

### Tiện ích giao diện và cá nhân hóa
- **3 câu hỏi gợi ý nhanh** đặt ngay phía trên khung nhập:
  - *Giúp tôi lập kế hoạch học tập.*
  - *Tóm tắt nội dung bài giảng.*
  - *Giúp tôi soạn email gửi giảng viên.*
- **Thông tin sinh viên ở đầu trang:** Hiển thị Họ và tên (`[HỌ TÊN CỦA TÔI]`), MSSV (`[MSSV CỦA TÔI]`), Trường (`Đại học Gia Định`), Học phần (`Nhập môn Công nghệ số và Trí tuệ nhân tạo`), Bài thực hành (`LAB 7`) và cho phép nhấn **Nhập họ tên & MSSV** để cập nhật trực tiếp.
- **Lưu trữ cục bộ trên trình duyệt:** Tự động lưu thông tin sinh viên, chế độ đang chọn và lịch sử trò chuyện hiện tại vào `localStorage` để không mất dữ liệu khi tải lại trang; nút **Cuộc trò chuyện mới** sẽ xóa lịch sử ở cả trình duyệt lẫn phiên làm việc trên máy chủ (`DELETE /api/chat/:sessionId`).
- **Tương thích đa thiết bị:** Giao diện tông màu xanh dương – trắng, tự động tối ưu bố cục cho cả máy tính và điện thoại.

---

## 4. Deployment & Installation (Cài đặt và triển khai)

### Công nghệ sử dụng trong dự án
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React, `react-markdown`, `remark-gfm`.
- **Backend:** Node.js (khuyến nghị `v22.x`), Express 4, `dotenv`, `@google/genai` (`^3.7.0`).

### Cấu hình biến môi trường
Ứng dụng không ghi cứng API Key trong mã nguồn. Trước khi chạy hoặc triển khai, tạo tệp `.env` từ mẫu `.env.example` (hoặc cấu hình trong mục Secrets/Environment Variables của môi trường chạy):

```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
GEMINI_MODEL="gemini-4-hydrogen"
```

- `GEMINI_API_KEY`: Khóa API Gemini hợp lệ dùng ở phía máy chủ (`server.ts`).
- `GEMINI_MODEL`: Tên mô hình Gemini muốn sử dụng (tùy chọn; mặc định trong mã nguồn là `gemini-4-hydrogen`).

### Các bước cài đặt và chạy cục bộ

```bash
# 1. Cài đặt các gói phụ thuộc
npm install

# 2. Chạy ứng dụng ở chế độ phát triển (Express + Vite middleware trên cổng 3000)
npm run dev
```

Sau khi khởi động thành công, máy chủ lắng nghe tại `http://localhost:3000`.

### Kiểm tra, đóng gói và chạy bản production

```bash
# Kiểm tra kiểu dữ liệu TypeScript
npm run lint

# Đóng gói giao diện frontend vào thư mục dist/
npm run build

# Khởi chạy máy chủ production trên cổng 3000 (hoặc biến PORT nếu có)
npm start
```

> **Lưu ý khi triển khai trực tuyến:** Đảm bảo nền tảng triển khai đã cài đặt biến môi trường `GEMINI_API_KEY` (và tùy chọn `GEMINI_MODEL`), chạy lệnh build `npm run build` và khởi động bằng `npm start` với `NODE_ENV=production`. Có thể kiểm tra trạng thái hoạt động của máy chủ qua đường dẫn `GET /api/health`.

---

## 5. Usage Guide (Hướng dẫn sử dụng)

1. **Cập nhật thông tin sinh viên:** Tại thanh thông tin ở đầu trang, nhấn **Nhập họ tên & MSSV** để điền họ tên và mã số sinh viên của bạn, sau đó nhấn **Lưu** (hoặc nhấn **Mặc định** để khôi phục giá trị ban đầu).
2. **Chọn chức năng học tập:** Chọn một trong 6 chức năng ở cột bên trái (trên máy tính) hoặc thanh chọn phía trên khung chat (trên điện thoại).
3. **Bắt đầu trò chuyện:**
   - Nhập câu hỏi, đề bài tập hoặc dán nội dung bài giảng vào ô nhập liệu rồi nhấn **Gửi** (hoặc phím `Enter`; dùng `Shift + Enter` để xuống dòng).
   - Hoặc bấm trực tiếp vào một trong **3 câu hỏi gợi ý nhanh** phía trên ô nhập, hay các câu hỏi mẫu ở màn hình chào.
4. **Hội thoại liên tục:** Quan sát trạng thái `Trợ lý AI đang trả lời...`. Khi AI trả lời xong, bạn có thể nhấn **Sao chép câu trả lời** hoặc tiếp tục hỏi nối tiếp trong cùng mạch hội thoại. Nếu muốn ngắt phản hồi giữa chừng, nhấn nút **Dừng**.
5. **Xóa lịch sử và bắt đầu mới:** Nhấn nút **Cuộc trò chuyện mới** ở góc trên bên phải hoặc trên thanh tiêu đề khung chat (và xác nhận xóa) để xóa toàn bộ lịch sử hội thoại cũ.

---

## 6. Updating & Upgrading (Cập nhật và nâng cấp)

### Nâng cấp LAB 8 (Hiện tại)
- Chuyển đổi luồng xử lý AI sang **Chatbot hội thoại đa lượt** sử dụng `ai.chats.create()` kèm lưu trữ phiên hội thoại trên máy chủ (`server.ts`) và trình duyệt.
- Cấu hình đọc mô hình từ biến môi trường `GEMINI_MODEL` với giá trị mặc định `gemini-4-hydrogen` (chuẩn hóa tiền tố `models/`, áp dụng `temperature = 0.2` cho các dòng mô hình hỗ trợ tham số này) và đọc `GEMINI_API_KEY` từ biến môi trường.
- Cập nhật System Prompt và User Prompt cho sinh viên Đại học Gia Định, hỗ trợ đầy đủ 4 nhóm tác vụ chính trong prompt: giải bài tập, tóm tắt bài giảng, lập kế hoạch học tập và soạn email.
- Bổ sung giao diện bong bóng chat trái/phải, trạng thái `Trợ lý AI đang trả lời...`, **3 câu hỏi gợi ý nhanh** và nút **Cuộc trò chuyện mới**.
- Hoàn thiện tài liệu `README.md` gồm đầy đủ 8 mục tại thư mục gốc dự án.

### Phiên bản LAB 7 (Nền tảng ban đầu)
- Xây dựng giao diện web tiếng Việt tông màu xanh dương – trắng, tương thích máy tính và điện thoại.
- Tích hợp phần thông tin sinh viên Đại học Gia Định và 6 chức năng hỗ trợ học tập cốt lõi.

---

## 7. Developer Contact (Thông tin liên hệ nhà phát triển)

- **Sinh viên thực hiện:** `[HỌ TÊN CỦA TÔI]`
- **Mã số sinh viên (MSSV):** `[MSSV CỦA TÔI]`
- **Trường:** Trường Đại học Gia Định (Gia Dinh University)
- **Học phần:** Nhập môn Công nghệ số và Trí tuệ nhân tạo
- **Bài thực hành:** LAB 7 & LAB 8

*(Thông tin liên hệ cá nhân như email hoặc liên kết mạng xã hội/kho lưu trữ chưa được thiết lập trong mã nguồn; sinh viên có thể bổ sung trực tiếp tại mục này trước khi nộp bài.)*

---

## 8. License & Copyright (Bản quyền và giấy phép)

- **Bản quyền:** Thuộc về sinh viên thực hiện bài thực hành học phần **Nhập môn Công nghệ số và Trí tuệ nhân tạo** — Trường Đại học Gia Định.
- **Giấy phép:** Dự án sử dụng giấy phép **Apache License 2.0** (`SPDX-License-Identifier: Apache-2.0`), phục vụ mục đích học tập, nghiên cứu và thực hành giáo dục phi thương mại.
