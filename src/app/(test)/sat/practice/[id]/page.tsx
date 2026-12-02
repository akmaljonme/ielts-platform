import { notFound } from "next/navigation";
import { drillAsModule, satDrills } from "@/content/sat";
import { secureModules } from "@/lib/secure-content";
import { SatRunner } from "@/components/sat/SatRunner";

export function generateStaticParams() {
  return satDrills.map((d) => ({ id: d.id }));
}

export default async function Page(props: PageProps<"/sat/practice/[id]">) {
  const { id } = await props.params;
  const d = satDrills.find((x) => x.id === id);
  if (!d) notFound();
  return <SatRunner kind="sat-drill" refId={d.id} title={d.title} modules={secureModules([drillAsModule(d)])} strategy={d.strategy} backHref={`/sat/${d.section}`} />;
}
