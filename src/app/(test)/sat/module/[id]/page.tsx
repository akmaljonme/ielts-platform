import { notFound } from "next/navigation";
import { satModules } from "@/content/sat";
import { SatRunner } from "@/components/sat/SatRunner";

export function generateStaticParams() {
  return satModules.map((m) => ({ id: m.id }));
}

export default async function Page(props: PageProps<"/sat/module/[id]">) {
  const { id } = await props.params;
  const m = satModules.find((x) => x.id === id);
  if (!m) notFound();
  return <SatRunner kind="sat-module" refId={m.id} title={m.title} modules={[m]} backHref={`/sat/${m.section}`} />;
}
