import { notFound } from "next/navigation";
import { sectionConfig, listeningSections } from "@/content";
import { secureRunner } from "@/lib/secure-content";
import { TestRunner } from "@/components/runner/TestRunner";

export function generateStaticParams() {
  return listeningSections.map((x) => x.id).map((id) => ({ id }));
}

export default async function Page(props: PageProps<"/listening/sections/[id]">) {
  const { id } = await props.params;
  const cfg = sectionConfig(id);
  if (!cfg) notFound();
  return <TestRunner {...secureRunner(cfg)} />;
}
