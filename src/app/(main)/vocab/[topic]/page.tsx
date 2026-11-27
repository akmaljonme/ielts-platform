import { notFound } from "next/navigation";
import { vocabTopics } from "@/content";
import { VocabTopicView } from "@/components/VocabTopicView";

export function generateStaticParams() {
  return vocabTopics.map((x) => x.id).map((topic) => ({ topic }));
}

export default async function Page(props: PageProps<"/vocab/[topic]">) {
  const { topic } = await props.params;
  const t = vocabTopics.find((v) => v.id === topic);
  if (!t) notFound();
  return <VocabTopicView topic={t} />;
}
