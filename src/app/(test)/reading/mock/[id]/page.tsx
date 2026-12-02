import { notFound } from "next/navigation";
import { mockConfig, readingMocks } from "@/content";
import { secureRunner } from "@/lib/secure-content";
import { TestRunner } from "@/components/runner/TestRunner";

export function generateStaticParams() {
  return readingMocks.map((x) => x.id).map((id) => ({ id }));
}

export default async function Page(props: PageProps<"/reading/mock/[id]">) {
  const { id } = await props.params;
  const cfg = mockConfig("reading", id);
  if (!cfg) notFound();
  return <TestRunner {...secureRunner(cfg)} />;
}
