import { hubData } from "@/content";
import { SkillHub } from "@/components/SkillHub";

export const metadata = { title: "Listening" };

export default function Page() {
  return <SkillHub skill="listening" data={hubData("listening")} />;
}
