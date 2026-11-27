import { notFound } from "next/navigation";
import { shadowingClips } from "@/content";
import { Shadowing } from "@/components/Shadowing";

export function generateStaticParams() {
  return shadowingClips.map((x) => x.id).map((id) => ({ id }));
}

export default async function Page(props: PageProps<"/speaking/shadowing/[id]">) {
  const { id } = await props.params;
  const clip = shadowingClips.find((c) => c.id === id);
  if (!clip) notFound();
  return <Shadowing clip={clip} />;
}
