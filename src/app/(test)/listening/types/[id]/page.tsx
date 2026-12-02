import { notFound } from "next/navigation";
import { drillConfig, listeningDrills } from "@/content";
import { secureRunner } from "@/lib/secure-content";
import { TestRunner } from "@/components/runner/TestRunner";

export function generateStaticParams() {
  return listeningDrills.map((x) => x.id).map((id) => ({ id }));
}

export default async function Page(props: PageProps<"/listening/types/[id]">) {
  const { id } = await props.params;
  const cfg = drillConfig("listening", id);
  if (!cfg) notFound();
  return <TestRunner {...secureRunner(cfg)} />;
}
