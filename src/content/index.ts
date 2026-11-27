// Kontentga kirish nuqtasi. Keyinchalik bu funksiyalar DB'dan o'qiydigan bo'ladi.
import { readingPassages, readingMocks, readingDrills } from "./reading";
import { listeningSections, listeningMocks, listeningDrills } from "./listening";
import { writingPrompts } from "./writing";
import { shadowingClips, speakingMocks } from "./speaking";
import { vocabTopics } from "./vocab";
import type { ListeningSection, ReadingPassage, TypeDrill } from "./types";
import type { RunnerConfig, RunnerPart } from "@/components/runner/types";

export { readingPassages, readingMocks, readingDrills, listeningSections, listeningMocks, listeningDrills, writingPrompts, shadowingClips, speakingMocks, vocabTopics };

const qCount = (groups: { questions: unknown[] }[]) => groups.reduce((n, g) => n + g.questions.length, 0);

export function passageToPart(p: ReadingPassage): RunnerPart {
  return { id: p.id, label: `Passage ${p.part}`, title: p.title, paragraphs: p.paragraphs, groups: p.groups, videoUrl: p.videoUrl };
}
export function sectionToPart(s: ListeningSection): RunnerPart {
  return {
    id: s.id,
    label: `Part ${s.part}`,
    title: s.title,
    listening: { context: s.context, voices: s.voices, accent: s.accent, script: s.script, audioUrl: s.audioUrl },
    groups: s.groups,
  };
}
function drillToPart(d: TypeDrill): RunnerPart {
  return {
    id: d.id,
    label: "Mashq",
    title: d.passage?.title ?? d.title,
    paragraphs: d.passage?.paragraphs,
    listening: d.listening,
    groups: d.groups,
  };
}

export function drillConfig(skill: "reading" | "listening", id: string): RunnerConfig | null {
  const d = (skill === "reading" ? readingDrills : listeningDrills).find((x) => x.id === id);
  if (!d) return null;
  return {
    skill,
    kind: skill === "reading" ? "reading-drill" : "listening-drill",
    refId: d.id,
    title: d.title,
    parts: [drillToPart(d)],
    isMock: false,
    backHref: `/${skill}`,
    strategy: d.strategy,
    defaultMode: "practice",
  };
}

export function passageConfig(id: string): RunnerConfig | null {
  const p = readingPassages.find((x) => x.id === id);
  if (!p) return null;
  return { skill: "reading", kind: "reading-passage", refId: p.id, title: `Passage ${p.part}: ${p.title}`, parts: [passageToPart(p)], isMock: false, backHref: "/reading", defaultMode: "practice" };
}

export function sectionConfig(id: string): RunnerConfig | null {
  const s = listeningSections.find((x) => x.id === id);
  if (!s) return null;
  return { skill: "listening", kind: "listening-section", refId: s.id, title: `Part ${s.part}: ${s.title}`, parts: [sectionToPart(s)], isMock: false, backHref: "/listening", defaultMode: "practice" };
}

export function mockConfig(skill: "reading" | "listening", id: string): RunnerConfig | null {
  if (skill === "reading") {
    const m = readingMocks.find((x) => x.id === id);
    if (!m) return null;
    const parts = m.passageIds.map((pid) => readingPassages.find((p) => p.id === pid)).filter(Boolean).map((p) => passageToPart(p!));
    return { skill, kind: "reading-mock", refId: m.id, title: m.title, parts, isMock: true, examTimeSec: 60 * 60, backHref: "/reading" };
  }
  const m = listeningMocks.find((x) => x.id === id);
  if (!m) return null;
  const parts = m.sectionIds.map((sid) => listeningSections.find((s) => s.id === sid)).filter(Boolean).map((s) => sectionToPart(s!));
  return { skill, kind: "listening-mock", refId: m.id, title: m.title, parts, isMock: true, backHref: "/listening" };
}

/** Hub sahifalari uchun yengil ro'yxatlar (to'liq matnsiz). */
export function hubData(skill: "reading" | "listening") {
  if (skill === "reading")
    return {
      drills: readingDrills.map((d) => ({ id: d.id, type: d.type, title: d.title, count: qCount(d.groups) })),
      units: readingPassages.map((p) => ({ id: p.id, part: p.part, title: p.title, topic: p.topic, difficulty: p.difficulty, count: qCount(p.groups), hasVideo: !!p.videoUrl })),
      mocks: readingMocks.map((m) => ({ id: m.id, title: m.title })),
    };
  return {
    drills: listeningDrills.map((d) => ({ id: d.id, type: d.type, title: d.title, count: qCount(d.groups) })),
    units: listeningSections.map((s) => ({ id: s.id, part: s.part, title: s.title, topic: s.accent, difficulty: undefined, count: qCount(s.groups), hasVideo: false })),
    mocks: listeningMocks.map((m) => ({ id: m.id, title: m.title })),
  };
}
export type HubData = ReturnType<typeof hubData>;
