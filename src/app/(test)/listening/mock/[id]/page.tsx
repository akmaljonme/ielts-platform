import { notFound } from "next/navigation";
import { mockConfig, listeningMocks } from "@/content";
import { TestRunner } from "@/components/runner/TestRunner";

export function generateStaticParams() {
  return listeningMocks.map((x) => x.id).map((id) => ({ id }));
}

export default async function Page(props: PageProps<"/listening/mock/[id]">) {
  const { id } = await props.params;
  const cfg = mockConfig("listening", id);
  if (!cfg) notFound();
  return <TestRunner {...cfg} />;
}
