import { notFound } from "next/navigation";
import { SatCourse } from "@/components/sat/SatCourse";
import { SAT_COURSES } from "@/lib/courses";

export function generateStaticParams() {
  return SAT_COURSES.map((c) => ({ slug: c.slug }));
}

export default async function Page(props: PageProps<"/sat/course/[slug]">) {
  const { slug } = await props.params;
  const c = SAT_COURSES.find((x) => x.slug === slug);
  if (!c) notFound();
  return <SatCourse slug={c.slug} title={c.title} desc={c.desc} />;
}
