export type StudyMode = "qa" | "exercise" | "summary" | "quiz" | "plan" | "exam";

export interface StudentProfile {
  name: string;
  studentId: string;
  school: string;
  course: string;
  lab: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  mode: StudyMode;
  createdAt: number;
  isError?: boolean;
}

export interface StudyFeature {
  id: StudyMode;
  title: string;
  shortTitle: string;
  description: string;
  placeholder: string;
  welcomeText: string;
  samplePrompts: string[];
}
