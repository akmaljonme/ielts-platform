import { notFound } from "next/navigation";
import { mockModules, satMocks } from "@/content/sat";
import { SatRunner } from "@/components/sat/SatRunner";

export function generateStaticParams() {
  return satMocks.map((m) => ({ id: m.id }));
}

export default async function Page(props: PageProps<"/sat/test/[id]">) {
  const { id } = await props.params;
  const mock = satMocks.find((x) => x.id === id);
  const modules = mockModules(id);
  if (!mock || !modules) notFound();
  return <SatRunner kind="sat-mock" refId={mock.id} title={mock.title} modules={modules} backHref="/sat/mock" />;
}
