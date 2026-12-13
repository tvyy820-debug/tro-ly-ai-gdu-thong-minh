import {
  BookOpen,
  Calculator,
  FileText,
  ClipboardCheck,
  CalendarDays,
  GraduationCap,
} from "lucide-react";
import type { StudyMode } from "../types/study";

interface FeatureIconProps {
  mode: StudyMode;
  className?: string;
}

export function FeatureIcon({ mode, className = "w-5 h-5" }: FeatureIconProps) {
  switch (mode) {
    case "qa":
      return <BookOpen className={className} aria-hidden="true" />;
    case "exercise":
      return <Calculator className={className} aria-hidden="true" />;
    case "summary":
      return <FileText className={className} aria-hidden="true" />;
    case "quiz":
      return <ClipboardCheck className={className} aria-hidden="true" />;
    case "plan":
      return <CalendarDays className={className} aria-hidden="true" />;
    case "exam":
      return <GraduationCap className={className} aria-hidden="true" />;
  }
}
