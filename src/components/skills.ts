import { AudioLines, BookMarked, BookOpen, CalendarCheck, Crown, Database, GraduationCap, Headphones, LayoutDashboard, Library, MessageSquareText, Mic, Music, NotebookPen, PenLine, PlayCircle, Sigma, Timer, TrendingUp, Trophy } from "lucide-react";

export const SKILLS = {
  reading: { label: "Reading", uz: "O'qish", icon: BookOpen, color: "text-white", bg: "bg-brand-500", ring: "ring-sky-200", href: "/reading" },
  listening: { label: "Listening", uz: "Tinglash", icon: Headphones, color: "text-ink-900", bg: "bg-red-500", ring: "ring-violet-200", href: "/listening" },
  writing: { label: "Writing", uz: "Yozish", icon: PenLine, color: "text-ink-900", bg: "bg-amber-500", ring: "ring-amber-200", href: "/writing" },
  speaking: { label: "Speaking", uz: "Gapirish", icon: Mic, color: "text-white", bg: "bg-ink-900", ring: "ring-emerald-200", href: "/speaking" },
} as const;

/** `group` — yon menyuda shu nom ostida turadi; `color` — belgi turadigan rangli katakcha */
export const NAV: { href: string; label: string; icon: typeof BookOpen; color: string; exact?: boolean; group?: string }[] = [
  { href: "/dashboard", label: "Bosh sahifa", icon: LayoutDashboard, color: "#0f7b6c" },
  { href: "/reading", label: "Reading", icon: BookOpen, color: "#0f7b6c", group: "Bo'limlar" },
  { href: "/listening", label: "Listening", icon: Headphones, color: "#1f9e8f", group: "Bo'limlar" },
  { href: "/writing", label: "Writing", icon: PenLine, color: "#3bb5a3", group: "Bo'limlar" },
  { href: "/speaking", label: "Speaking", icon: Mic, color: "#2aa896", group: "Bo'limlar" },
  { href: "/shadowing", label: "Shadowing", icon: AudioLines, color: "#35a08f", group: "Bo'limlar" },
  { href: "/mocks", label: "Mock testlar", icon: Timer, color: "#128273" },
  { href: "/videos", label: "Video darslar", icon: PlayCircle, color: "#35a08f" },
  { href: "/vocab", label: "Lug'at", icon: Library, color: "#1fa391" },
  { href: "/progress", label: "Natijalar", icon: TrendingUp, color: "#2b8b7c" },
  { href: "/mistakes", label: "Saved & Mistakes", icon: NotebookPen, color: "#259585" },
  { href: "/pro", label: "Pro obuna", icon: Crown, color: "#3bb5a3" },
  { href: "/tutor", label: "AI Ustoz", icon: MessageSquareText, color: "#0f7b6c" },
];

export const SAT_NAV: typeof NAV = [
  { href: "/sat", label: "Home", icon: LayoutDashboard, color: "#0f7b6c", exact: true },
  { href: "/sat/planner", label: "Study Planner", icon: CalendarCheck, color: "#128273" },
  { href: "/progress", label: "Analytics", icon: TrendingUp, color: "#2b8b7c" },
  { href: "/mistakes", label: "Saved & Mistakes", icon: NotebookPen, color: "#259585" },
  { href: "/sat/rw", label: "Reading & Writing", icon: BookOpen, color: "#0f7b6c", group: "Bo'limlar" },
  { href: "/sat/math", label: "Math & Desmos", icon: Sigma, color: "#1f9e8f", group: "Bo'limlar" },
  { href: "/sat/course/math800", label: "Math 800", icon: GraduationCap, color: "#2aa896", group: "Kurslar" },
  { href: "/sat/course/ace-reading", label: "ACE the Reading", icon: BookMarked, color: "#3bb5a3", group: "Kurslar" },
  { href: "/sat/bank", label: "Question Bank", icon: Database, color: "#128273", group: "Mashq" },
  { href: "/sat/mock", label: "Full-length Test", icon: Timer, color: "#0f7b6c", group: "Mashq" },
  { href: "/vocab", label: "Vocab", icon: Library, color: "#1fa391", group: "Mashq" },
  { href: "/shadowing", label: "Shadowing", icon: AudioLines, color: "#2aa896", group: "Mashq" },
  { href: "/sat/olympiad", label: "Weekly Olympiad", icon: Trophy, color: "#35a08f", group: "Mashq" },
  { href: "/playlist", label: "My Playlist", icon: Music, color: "#2b8b7c", group: "Yana" },
  { href: "/videos", label: "Video darslar", icon: PlayCircle, color: "#35a08f", group: "Yana" },
  { href: "/pro", label: "Pro obuna", icon: Crown, color: "#3bb5a3", group: "Yana" },
  { href: "/tutor", label: "AI Instructor", icon: MessageSquareText, color: "#0f7b6c" },
];

export const QUESTION_TYPE_LABELS: Record<string, string> = {
  tfng: "True / False / Not Given",
  ynng: "Yes / No / Not Given",
  mcq: "Multiple Choice",
  "matching-headings": "Matching Headings",
  "matching-information": "Matching Information",
  "matching-features": "Matching Features",
  "sentence-completion": "Sentence Completion",
  "summary-completion": "Summary Completion",
  "short-answer": "Short Answer",
  "form-completion": "Form Completion",
  "note-completion": "Note Completion",
  "table-completion": "Table Completion",
  "map-labelling": "Map Labelling",
};

export const SAT_DOMAIN_LABELS: Record<string, string> = {
  "information-ideas": "Information and Ideas",
  "craft-structure": "Craft and Structure",
  "expression-ideas": "Expression of Ideas",
  conventions: "Standard English Conventions",
  algebra: "Algebra",
  "advanced-math": "Advanced Math",
  "data-analysis": "Problem-Solving and Data Analysis",
  "geometry-trig": "Geometry and Trigonometry",
};
