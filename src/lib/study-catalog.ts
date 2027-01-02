import { hubData,readingMocks } from "@/content";
import { skills, type Exercise } from "@/lib/learning";
export function studyCatalog() {
  const catalog: Exercise[] = skills.flatMap((skill) => {
    const d = hubData(skill);
    return [
      ...d.drills.map((x) => ({
        count:x.count,
        id: x.id,
        title: x.title,
        skill,
        type: x.type,
        href: "/" + skill + "/types/" + x.id,
      })),
      ...d.units.map((x) => ({
        count:x.count,
        id: x.id,
        title: x.title,
        skill,
        type: "Part " + x.part,
        section: x.part,
        href:
          "/" +
          skill +
          (skill === "reading" ? "/passages/" : "/sections/") +
          x.id,
      })),
      ...d.mocks.map((x) => ({
        id: x.id,
        title: x.title,
        skill,
        type: "Mock",
        mock: true,
        parts:readingMocks.find(m=>m.id===x.id)?.passageIds,
        href: "/" + skill + "/mock/" + x.id,
      })),
    ];
  });
  return catalog;
}
