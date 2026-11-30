// Video darslar: bo'limlar, mavzular (savol turlari) va umumiy tiplar.
import { QUESTION_TYPE_LABELS, SAT_DOMAIN_LABELS } from "@/components/skills";

export type VideoExam = "ielts" | "sat";
export type VideoSection = "reading" | "listening" | "writing" | "speaking" | "sat-rw" | "sat-math";

export interface VideoRow {
  id: string;
  exam: VideoExam;
  section: VideoSection;
  topic: string | null;
  title: string;
  description: string | null;
  position: number;
  is_free: boolean;
  kind: "file" | "link";
  published: boolean;
  created_at: string;
  /** Muqova rasmi (YouTube'dan yoki fayldan olingan kadr) */
  thumb: string | null;
}

export const SECTIONS: Record<VideoExam, VideoSection[]> = { ielts: ["reading", "listening", "writing", "speaking"], sat: ["sat-rw", "sat-math"] };
export const SECTION_LABEL: Record<VideoSection, string> = {
  reading: "Reading", listening: "Listening", writing: "Writing", speaking: "Speaking", "sat-rw": "Reading & Writing", "sat-math": "Math",
};

const pick = (keys: string[], labels: Record<string, string>) => Object.fromEntries(keys.map((k) => [k, labels[k] ?? k]));
/** Har bir bo'limda video qaysi mavzu (savol turi) haqida ekanini belgilash uchun ro'yxat */
export const TOPICS: Record<VideoSection, Record<string, string>> = {
  reading: pick(["tfng", "ynng", "mcq", "matching-headings", "matching-information", "matching-features", "sentence-completion", "summary-completion", "short-answer"], QUESTION_TYPE_LABELS),
  listening: pick(["form-completion", "note-completion", "table-completion", "mcq", "matching-features", "sentence-completion", "short-answer", "map-labelling"], QUESTION_TYPE_LABELS),
  writing: { task1: "Task 1", task2: "Task 2" },
  speaking: { part1: "Part 1", part2: "Part 2 (cue card)", part3: "Part 3" },
  "sat-rw": pick(["information-ideas", "craft-structure", "expression-ideas", "conventions"], SAT_DOMAIN_LABELS),
  "sat-math": pick(["algebra", "advanced-math", "data-analysis", "geometry-trig"], SAT_DOMAIN_LABELS),
};
export const topicLabel = (section: VideoSection, topic: string | null) => (topic ? (TOPICS[section][topic] ?? topic) : null);

/** YouTube havolasidan video identifikatori va muqova rasmi */
export function youtubeThumb(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/);
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : null;
}
