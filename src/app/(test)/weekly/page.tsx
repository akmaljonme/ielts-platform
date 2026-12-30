import { readingDrills, listeningDrills, drillConfig } from "@/content";
import { secureRunner } from "@/lib/secure-content";
import { TestRunner } from "@/components/runner/TestRunner";
export default async function Page({ searchParams }: { searchParams: Promise<{ types?: string; skill?: string }> }) {
  const params = await searchParams;
  const types = params.types?.split(",") ?? [];
  const skill = params.skill === "listening" ? "listening" : "reading";
  const drills = skill === "reading" ? readingDrills : listeningDrills;
  const sorted = drills.slice().sort((a, b) => Number(types.includes(b.type)) - Number(types.includes(a.type)));
  const studied = sorted.filter((d) => types.includes(d.type) && d.type !== "table-completion");
  const selected = (studied.length ? studied : sorted).slice(0, 2);
  let number = 0;
  const parts = selected.map((d, i) => {
    const p = drillConfig(skill, d.id)!.parts[0];
    return {
      ...p,
      label: "Qism " + (i + 1),
      groups: p.groups.map((g) => ({
        ...g,
        questions: g.questions.slice(0, 6 / selected.length).map((q) => ({ ...q, number: ++number })),
      })),
    };
  });
  return (
    <TestRunner
      {...secureRunner({
        skill,
        kind: skill === "reading" ? "reading-drill" : "listening-drill",
        refId: "weekly-" + skill,
        title: "Haftalik tekshiruv",
        parts,
        isMock: false,
        defaultMode: "practice",
        backHref: "/dashboard",
      })}
    />
  );
}
