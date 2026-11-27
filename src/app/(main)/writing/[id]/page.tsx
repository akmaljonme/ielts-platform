import { notFound } from "next/navigation";
import { vocabTopics, writingPrompts } from "@/content";
import type { WritingPrompt } from "@/content/types";
import { WritingEditor } from "@/components/WritingEditor";

export function generateStaticParams() {
  return [...writingPrompts.map((x) => x.id), ...vocabTopics.map((v) => `topic-${v.id}`)].map((id) => ({ id }));
}

export default async function Page(props: PageProps<"/writing/[id]">) {
  const { id } = await props.params;
  let prompt: WritingPrompt | undefined = writingPrompts.find((w) => w.id === id);
  let back = "/writing";
  // Lug'at mavzusidagi esse: /writing/topic-education
  if (!prompt && id.startsWith("topic-")) {
    const t = vocabTopics.find((v) => v.id === id.slice(6));
    if (t) {
      prompt = { id, task: 2, type: "opinion", topic: t.title, prompt: t.essayPrompt, minWords: 250, minutes: 40 };
      back = `/vocab/${t.id}`;
    }
  }
  if (!prompt) notFound();
  return <WritingEditor prompt={prompt} backHref={back} />;
}
