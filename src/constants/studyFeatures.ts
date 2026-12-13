import type { StudentProfile, StudyFeature, StudyMode } from "../types/study";

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  name: "[HỌ TÊN CỦA TÔI]",
  studentId: "[MSSV CỦA TÔI]",
  school: "Đại học Gia Định",
  course: "Nhập môn Công nghệ số và Trí tuệ nhân tạo",
  lab: "LAB 7",
};

export interface QuickSuggestion {
  text: string;
  targetMode?: StudyMode;
}

export const QUICK_SUGGESTIONS: QuickSuggestion[] = [
  { text: "Giúp tôi lập kế hoạch học tập.", targetMode: "plan" },
  { text: "Tóm tắt nội dung bài giảng.", targetMode: "summary" },
  { text: "Giúp tôi soạn email gửi giảng viên.", targetMode: "qa" },
];

export const STUDY_FEATURES: StudyFeature[] = [
  {
    id: "qa",
    title: "Hỏi đáp kiến thức các môn học",
    shortTitle: "Hỏi đáp kiến thức",
    description: "Giải thích khái niệm dễ hiểu, đúng trọng tâm kèm ví dụ thực tế.",
    placeholder: "Nhập câu hỏi về môn học hoặc khái niệm bạn muốn tìm hiểu...",
    welcomeText:
      "Mình sẽ giúp bạn nắm chắc bản chất kiến thức các môn học bằng ngôn ngữ dễ hiểu, chính xác và luôn kèm theo ví dụ thực tế gần gũi.",
    samplePrompts: [
      "Phân biệt Trí tuệ nhân tạo (AI), Học máy (Machine Learning) và Học sâu (Deep Learning) kèm ví dụ thực tế.",
      "Điện toán đám mây là gì? So sánh 3 mô hình IaaS, PaaS và SaaS trong đời sống sinh viên.",
      "Giải thích nguyên lý hoạt động của mạng máy tính và giao thức HTTP/HTTPS.",
    ],
  },
  {
    id: "exercise",
    title: "Giải bài tập từng bước",
    shortTitle: "Giải bài tập",
    description: "Phân tích đề, áp dụng công thức và trình bày lời giải từng bước.",
    placeholder: "Nhập đề bài tập cần hướng dẫn giải chi tiết từng bước...",
    welcomeText:
      "Hãy gửi đề bài tập của bạn! Mình sẽ phân tích dữ kiện, nêu công thức áp dụng và giải thích chi tiết từng bước để bạn tự làm lại được.",
    samplePrompts: [
      "Hãy hướng dẫn từng bước chuyển đổi số thập phân 156 sang hệ nhị phân (hệ 2) và hệ thập lục phân (hệ 16).",
      "Giải từng bước bài toán tính độ phức tạp thời gian của thuật toán tìm kiếm nhị phân.",
      "Hướng dẫn từng bước viết hàm Python tính điểm trung bình tích lũy và xếp loại học lực sinh viên.",
    ],
  },
  {
    id: "summary",
    title: "Tóm tắt tài liệu",
    shortTitle: "Tóm tắt tài liệu",
    description: "Chắt lọc ý chính, từ khóa trọng tâm và bảng so sánh dễ nhớ.",
    placeholder: "Dán đoạn văn bản, nội dung bài giảng hoặc chủ đề cần tóm tắt...",
    welcomeText:
      "Dán nội dung giáo trình, slide hoặc tài liệu học tập vào đây. Mình sẽ hệ thống hóa thành các ý chính ngắn gọn, từ khóa trọng tâm và ví dụ minh họa.",
    samplePrompts: [
      "Tóm tắt các bước trong quy trình tư duy thiết kế (Design Thinking) kèm ví dụ ứng dụng.",
      "Tóm tắt những nguyên tắc cốt lõi về An toàn thông tin và bảo vệ dữ liệu cá nhân trên không gian mạng.",
      "Hệ thống hóa các thế hệ máy tính từ thế hệ 1 đến thế hệ 5 thành bảng tóm tắt ngắn gọn.",
    ],
  },
  {
    id: "quiz",
    title: "Tạo câu hỏi trắc nghiệm",
    shortTitle: "Tạo trắc nghiệm",
    description: "Sinh bộ câu hỏi ôn luyện kèm đáp án và giải thích chi tiết.",
    placeholder: "Nhập chủ đề, chương học hoặc dán nội dung để tạo câu hỏi trắc nghiệm...",
    welcomeText:
      "Nhập chủ đề hoặc dán đoạn tài liệu bạn muốn tự kiểm tra. Mình sẽ tạo bộ câu hỏi trắc nghiệm 4 phương án A, B, C, D kèm đáp án và giải thích ở cuối.",
    samplePrompts: [
      "Tạo 5 câu hỏi trắc nghiệm về Trí tuệ nhân tạo tạo sinh (Generative AI) và kỹ thuật viết Prompt hiệu quả.",
      "Tạo 5 câu hỏi trắc nghiệm ôn tập kiến thức cơ bản về hệ điều hành và phần cứng máy tính.",
      "Tạo 5 câu hỏi trắc nghiệm về đạo đức số và bản quyền khi sử dụng AI trong học tập đại học.",
    ],
  },
  {
    id: "plan",
    title: "Lập kế hoạch học tập",
    shortTitle: "Kế hoạch học tập",
    description: "Xây dựng lịch học khoa học theo tuần/ngày và phương pháp ôn tập.",
    placeholder: "Mô tả môn học, quỹ thời gian rảnh mỗi ngày và mục tiêu của bạn...",
    welcomeText:
      "Cho mình biết môn học, số ngày còn lại và quỹ thời gian bạn có thể dành ra mỗi ngày. Mình sẽ thiết kế lịch trình học tập khoa học, khả thi nhất.",
    samplePrompts: [
      "Lập kế hoạch tự học môn Nhập môn Công nghệ số và Trí tuệ nhân tạo trong 7 ngày, mỗi ngày 90 phút.",
      "Thiết kế thời gian biểu ôn tập song song 3 môn đại cương trong 2 tuần cho sinh viên năm nhất.",
      "Gợi ý kế hoạch học Python cơ bản từ con số 0 trong 4 tuần cho sinh viên Đại học Gia Định.",
    ],
  },
  {
    id: "exam",
    title: "Hỗ trợ ôn thi",
    shortTitle: "Hỗ trợ ôn thi",
    description: "Tổng hợp trọng tâm đề thi, lỗi sai hay gặp và mẹo ghi nhớ nhanh.",
    placeholder: "Nhập tên học phần, các chương cần ôn hoặc dạng câu hỏi thi...",
    welcomeText:
      "Mình sẽ giúp bạn khoanh vùng kiến thức trọng tâm, chỉ ra các bẫy thường gặp trong đề thi và gợi ý mẹo ghi nhớ nhanh hiệu quả.",
    samplePrompts: [
      "Tổng hợp kiến thức trọng tâm ôn thi cuối kỳ môn Nhập môn Công nghệ số và Trí tuệ nhân tạo.",
      "Những lỗi sai phổ biến khi làm bài thi trắc nghiệm về mạng máy tính và bảo mật là gì?",
      "Hướng dẫn cách trình bày câu hỏi tự luận về ứng dụng AI trong ngành nghề tương lai để đạt điểm cao.",
    ],
  },
];
