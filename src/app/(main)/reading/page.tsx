import { hubData } from "@/content";
import { SkillHub } from "@/components/SkillHub";

export const metadata = { title: "Reading" };

export default function Page() {
  return <SkillHub skill="reading" data={hubData("reading")} />;
}
