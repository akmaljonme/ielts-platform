import { notFound } from "next/navigation";
import { speakingMocks } from "@/content";
import { SpeakingMockRunner } from "@/components/SpeakingMockRunner";

export function generateStaticParams() {
  return speakingMocks.map((x) => x.id).map((id) => ({ id }));
}

export default async function Page(props: PageProps<"/speaking/mock/[id]">) {
  const { id } = await props.params;
  const mock = speakingMocks.find((c) => c.id === id);
  if (!mock) notFound();
  return <SpeakingMockRunner mock={mock} />;
}
