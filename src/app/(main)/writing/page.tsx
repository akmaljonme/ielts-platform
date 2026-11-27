import { writingPrompts } from "@/content";
import { WritingHub } from "@/components/WritingHub";

export const metadata = { title: "Writing" };

export default function Page() {
  return <WritingHub prompts={writingPrompts.map(({ id, task, type, topic, prompt }) => ({ id, task, type, topic, prompt }))} />;
}
