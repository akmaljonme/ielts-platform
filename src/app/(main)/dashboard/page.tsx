import { Learning } from "@/components/home/Learning";
import { hubData } from "@/content";
import { skills, type Exercise } from "@/lib/learning";
export const metadata = { title: "Bosh sahifa" };
export default function Page() {
  const catalog: Exercise[] = skills.flatMap((skill) => {
    const d = hubData(skill);
    return [
      ...d.drills.map((x) => ({ id: x.id, title: x.title, skill, type: x.type, href: "/" + skill + "/types/" + x.id })),
      ...d.units.map((x) => ({
        id: x.id,
        title: x.title,
        skill,
        type: "Part " + x.part,
        section: x.part,
        href: "/" + skill + (skill === "reading" ? "/passages/" : "/sections/") + x.id,
      })),
      ...d.mocks.map((x) => ({
        id: x.id,
        title: x.title,
        skill,
        type: "Mock",
        mock: true,
        href: "/" + skill + "/mock/" + x.id,
      })),
    ];
  });
  return <Learning catalog={catalog} />;
}
