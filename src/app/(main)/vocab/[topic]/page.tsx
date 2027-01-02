import { catalog } from "@/content/vocab-catalog";
import { notFound } from "next/navigation";

import { VocabTopicView } from "@/components/VocabTopicView";

export function generateStaticParams() {
  return catalog.map((x) => x.id).map((topic) => ({ topic }));
}

export default async function Page(props: PageProps<"/vocab/[topic]">) {
  const { topic } = await props.params;
  const t = catalog.find((v) => v.id === topic);
  if (!t) notFound();
  return <VocabTopicView topic={t} />;
}
