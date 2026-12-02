import { notFound } from "next/navigation";
import { passageConfig, readingPassages } from "@/content";
import { secureRunner } from "@/lib/secure-content";
import { TestRunner } from "@/components/runner/TestRunner";

export function generateStaticParams() {
  return readingPassages.map((x) => x.id).map((id) => ({ id }));
}

export default async function Page(props: PageProps<"/reading/passages/[id]">) {
  const { id } = await props.params;
  const cfg = passageConfig(id);
  if (!cfg) notFound();
  return <TestRunner {...secureRunner(cfg)} />;
}
