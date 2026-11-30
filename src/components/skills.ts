import { BookOpen, Headphones, PenLine, Mic, Library, MessageSquareText, LayoutDashboard, Sigma, Timer, TrendingUp, PlayCircle, Crown } from "lucide-react";

export const SKILLS = {
  reading: { label: "Reading", uz: "O'qish", icon: BookOpen, color: "text-white", bg: "bg-brand-500", ring: "ring-sky-200", href: "/reading" },
  listening: { label: "Listening", uz: "Tinglash", icon: Headphones, color: "text-ink-900", bg: "bg-red-500", ring: "ring-violet-200", href: "/listening" },
  writing: { label: "Writing", uz: "Yozish", icon: PenLine, color: "text-ink-900", bg: "bg-amber-500", ring: "ring-amber-200", href: "/writing" },
  speaking: { label: "Speaking", uz: "Gapirish", icon: Mic, color: "text-white", bg: "bg-ink-900", ring: "ring-emerald-200", href: "/speaking" },
} as const;

/** `group` — yon menyuda shu nom ostida turadi; `color` — belgi turadigan rangli katakcha */
export const NAV: { href: string; label: string; icon: typeof BookOpen; color: string; exact?: boolean; group?: string }[] = [
  { href: "/dashboard", label: "Bosh sahifa", icon: LayoutDashboard, color: "#f5b800" },
  { href: "/reading", label: "Reading", icon: BookOpen, color: "#1296f8", group: "Bo'limlar" },
  { href: "/listening", label: "Listening", icon: Headphones, color: "#ff5d47", group: "Bo'limlar" },
  { href: "/writing", label: "Writing", icon: PenLine, color: "#f59e0b", group: "Bo'limlar" },
  { href: "/speaking", label: "Speaking", icon: Mic, color: "#10b981", group: "Bo'limlar" },
  { href: "/mocks", label: "Mock testlar", icon: Timer, color: "#8b5cf6" },
  { href: "/videos", label: "Video darslar", icon: PlayCircle, color: "#ec4899" },
  { href: "/vocab", label: "Lug'at", icon: Library, color: "#14b8a6" },
  { href: "/progress", label: "Natijalar", icon: TrendingUp, color: "#0ea5e9" },
  { href: "/pro", label: "Pro obuna", icon: Crown, color: "#f59e0b" },
  { href: "/tutor", label: "AI Ustoz", icon: MessageSquareText, color: "#f5b800" },
];

export const SAT_NAV: typeof NAV = [
  { href: "/sat", label: "Bosh sahifa", icon: LayoutDashboard, color: "#f5b800", exact: true },
  { href: "/sat/rw", label: "Reading & Writing", icon: BookOpen, color: "#1296f8", group: "Bo'limlar" },
  { href: "/sat/math", label: "Math", icon: Sigma, color: "#ff5d47", group: "Bo'limlar" },
  { href: "/sat/mock", label: "Mock test", icon: Timer, color: "#8b5cf6" },
  { href: "/videos", label: "Video darslar", icon: PlayCircle, color: "#ec4899" },
  { href: "/vocab", label: "Lug'at", icon: Library, color: "#14b8a6" },
  { href: "/progress", label: "Natijalar", icon: TrendingUp, color: "#0ea5e9" },
  { href: "/pro", label: "Pro obuna", icon: Crown, color: "#f59e0b" },
  { href: "/tutor", label: "AI Ustoz", icon: MessageSquareText, color: "#f5b800" },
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
