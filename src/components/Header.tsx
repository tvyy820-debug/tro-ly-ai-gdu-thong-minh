import { useState } from "react";
import { Pencil, Check, X, RotateCcw } from "lucide-react";
import type { StudentProfile } from "../types/study";
import { DEFAULT_STUDENT_PROFILE } from "../constants/studyFeatures";

interface HeaderProps {
  student: StudentProfile;
  onUpdateStudent: (next: StudentProfile) => void;
  onClearChat: () => void;
  hasMessages: boolean;
}

export function Header({
  student,
  onUpdateStudent,
  onClearChat,
  hasMessages,
}: HeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(student.name);
  const [draftId, setDraftId] = useState(student.studentId);

  const openEditor = () => {
    setDraftName(student.name);
    setDraftId(student.studentId);
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateStudent({
      ...student,
      name: draftName.trim() || DEFAULT_STUDENT_PROFILE.name,
      studentId: draftId.trim() || DEFAULT_STUDENT_PROFILE.studentId,
    });
    setIsEditing(false);
  };

  const handleResetDefault = () => {
    onUpdateStudent(DEFAULT_STUDENT_PROFILE);
    setDraftName(DEFAULT_STUDENT_PROFILE.name);
    setDraftId(DEFAULT_STUDENT_PROFILE.studentId);
    setIsEditing(false);
  };

  return (
    <div className="bg-white border-b border-slate-200 shrink-0">
      {/* Top Bar: 3 zones separated by gap-8 */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8 border-b border-slate-100">
        {/* Zone 1: Brand Title */}
        <a
          href="#top"
          className="flex items-center gap-2.5 text-slate-900 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="shrink-0"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="8" fill="#1D4ED8" />
            <path
              d="M16 7L26 12L16 17L6 12L16 7Z"
              stroke="white"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M10 14.5V20.5C10 22.2 12.7 23.8 16 23.8C19.3 23.8 22 22.2 22 20.5V14.5"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M25 13V19.5"
              stroke="#93C5FD"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-display font-bold text-sm sm:text-base tracking-tight text-blue-900">
            TRỢ LÝ AI HỌC TẬP THÔNG MINH
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#thong-tin-sinh-vien"
            className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            Thông tin sinh viên
          </a>
          <a
            href="#chuc-nang"
            className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            Chức năng
          </a>
          <a
            href="#khung-tro-chuyen"
            className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            Khung trò chuyện
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onClearChat}
            disabled={!hasMessages}
            className="px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Cuộc trò chuyện mới</span>
          </button>
        </div>
      </header>

      {/* Student Information Section at Top of Page */}
      <section
        id="thong-tin-sinh-vien"
        aria-label="Thông tin sinh viên"
        className="bg-gradient-to-r from-blue-50/80 via-white to-blue-50/60"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
          {!isEditing ? (
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-0 lg:divide-x lg:divide-slate-200 flex-1">
                <div className="lg:pr-4">
                  <div className="text-xs font-medium text-slate-500">Họ và tên</div>
                  <div className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                    {student.name}
                  </div>
                </div>
                <div className="lg:px-4">
                  <div className="text-xs font-medium text-slate-500">MSSV</div>
                  <div className="text-sm font-semibold font-mono tabular-nums text-blue-800 truncate mt-0.5">
                    {student.studentId}
                  </div>
                </div>
                <div className="lg:px-4">
                  <div className="text-xs font-medium text-slate-500">Trường</div>
                  <div className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                    {student.school}
                  </div>
                </div>
                <div className="lg:px-4">
                  <div className="text-xs font-medium text-slate-500">Học phần</div>
                  <div
                    className="text-sm font-semibold text-slate-900 truncate mt-0.5"
                    title={student.course}
                  >
                    {student.course}
                  </div>
                </div>
                <div className="lg:pl-4">
                  <div className="text-xs font-medium text-slate-500">Bài thực hành</div>
                  <div className="text-sm font-bold font-mono tabular-nums text-blue-700 mt-0.5">
                    {student.lab}
                  </div>
                </div>
              </div>

              <div className="flex items-center shrink-0">
                <button
                  type="button"
                  onClick={openEditor}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-blue-700 bg-white border border-blue-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Nhập họ tên & MSSV</span>
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSave}
              className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
            >
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="student-name-input"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Họ và tên sinh viên
                </label>
                <input
                  id="student-name-input"
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn An"
                  className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>
              <div className="w-full sm:w-48">
                <label
                  htmlFor="student-id-input"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  MSSV
                </label>
                <input
                  id="student-id-input"
                  type="text"
                  value={draftId}
                  onChange={(e) => setDraftId(e.target.value)}
                  placeholder="Ví dụ: 24110001"
                  className="w-full min-h-[40px] px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="submit"
                  className="min-h-[40px] px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Lưu</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                >
                  Mặc định
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  aria-label="Hủy chỉnh sửa"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
