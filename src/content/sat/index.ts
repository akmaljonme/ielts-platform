// SAT kontentiga kirish nuqtasi.
import { rwModules } from "./rw-mock";
import { rwDrills } from "./rw-drills";
import { mathModules } from "./math-mock";
import { mathDrills } from "./math-drills";
import type { SatDrill, SatMock, SatModule } from "./types";

export const satModules: SatModule[] = [...rwModules, ...mathModules];
export const satDrills: SatDrill[] = [...rwDrills, ...mathDrills];
export const satMocks: SatMock[] = [
  { id: "sat-mock-1", title: "Digital SAT Mock Test 1", moduleIds: ["sat-rw-m1", "sat-rw-m2", "sat-math-m1", "sat-math-m2"] },
];

/** Mashqni "modul" ko'rinishiga keltirish (test dvigateli bitta formatda ishlaydi). */
export function drillAsModule(d: SatDrill): SatModule {
  return { id: d.id, section: d.section, index: 1, title: d.title, minutes: 0, questions: d.questions };
}

export function mockModules(id: string): SatModule[] | null {
  const m = satMocks.find((x) => x.id === id);
  if (!m) return null;
  const mods = m.moduleIds.map((mid) => satModules.find((x) => x.id === mid));
  return mods.every(Boolean) ? (mods as SatModule[]) : null;
}

/** Hub sahifalari uchun yengil ro'yxatlar. */
export function satHubData() {
  return {
    drills: satDrills.map((d) => ({ id: d.id, section: d.section, domain: d.domain, title: d.title, titleUz: d.titleUz, count: d.questions.length })),
    modules: satModules.map((m) => ({ id: m.id, section: m.section, index: m.index, title: m.title, minutes: m.minutes, count: m.questions.length })),
    mocks: satMocks.map((m) => ({ id: m.id, title: m.title })),
  };
}
export type SatHubData = ReturnType<typeof satHubData>;
