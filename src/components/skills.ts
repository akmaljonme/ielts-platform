import { BookOpen, Headphones, PenLine, Mic, Library, MessageSquareText, LayoutDashboard, Sigma, Timer, TrendingUp, PlayCircle } from "lucide-react";

export const SKILLS = {
  reading: { label: "Reading", uz: "O'qish", icon: BookOpen, color: "text-white", bg: "bg-brand-500", ring: "ring-sky-200", href: "/reading" },
  listening: { label: "Listening", uz: "Tinglash", icon: Headphones, color: "text-ink-900", bg: "bg-red-500", ring: "ring-violet-200", href: "/listening" },
  writing: { label: "Writing", uz: "Yozish", icon: PenLine, color: "text-ink-900", bg: "bg-amber-500", ring: "ring-amber-200", href: "/writing" },
  speaking: { label: "Speaking", uz: "Gapirish", icon: Mic, color: "text-white", bg: "bg-ink-900", ring: "ring-emerald-200", href: "/speaking" },
} as const;

/** `group` — yon menyuda shu nom ostida guruhlanadi */
export const NAV: { href: string; label: string; icon: typeof BookOpen; exact?: boolean; group?: string }[] = [
  { href: "/dashboard", label: "Bosh sahifa", icon: LayoutDashboard },
  { href: "/reading", label: "Reading", icon: BookOpen, group: "Bo'limlar" },
  { href: "/listening", label: "Listening", icon: Headphones, group: "Bo'limlar" },
  { href: "/writing", label: "Writing", icon: PenLine, group: "Bo'limlar" },
  { href: "/speaking", label: "Speaking", icon: Mic, group: "Bo'limlar" },
  { href: "/mocks", label: "Mock testlar", icon: Timer, group: "O'rganish" },
  { href: "/videos", label: "Video darslar", icon: PlayCircle, group: "O'rganish" },
  { href: "/vocab", label: "Lug'at", icon: Library, group: "O'rganish" },
  { href: "/progress", label: "Natijalar", icon: TrendingUp, group: "O'rganish" },
  { href: "/tutor", label: "AI Ustoz", icon: MessageSquareText },
];

export const SAT_NAV: typeof NAV = [
  { href: "/sat", label: "Bosh sahifa", icon: LayoutDashboard, exact: true },
  { href: "/sat/rw", label: "Reading & Writing", icon: BookOpen, group: "Bo'limlar" },
  { href: "/sat/math", label: "Math", icon: Sigma, group: "Bo'limlar" },
  { href: "/sat/mock", label: "Mock test", icon: Timer, group: "Bo'limlar" },
  { href: "/videos", label: "Video darslar", icon: PlayCircle, group: "O'rganish" },
  { href: "/vocab", label: "Lug'at", icon: Library, group: "O'rganish" },
  { href: "/progress", label: "Natijalar", icon: TrendingUp, group: "O'rganish" },
  { href: "/tutor", label: "AI Ustoz", icon: MessageSquareText },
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
