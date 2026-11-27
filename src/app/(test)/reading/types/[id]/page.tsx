import { notFound } from "next/navigation";
import { drillConfig, readingDrills } from "@/content";
import { TestRunner } from "@/components/runner/TestRunner";

export function generateStaticParams() {
  return readingDrills.map((x) => x.id).map((id) => ({ id }));
}

export default async function Page(props: PageProps<"/reading/types/[id]">) {
  const { id } = await props.params;
  const cfg = drillConfig("reading", id);
  if (!cfg) notFound();
  return <TestRunner {...cfg} />;
}
