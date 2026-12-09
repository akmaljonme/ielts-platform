import { notFound } from "next/navigation";
import { writingPrompts } from "@/content";
import { WritingExam } from "@/components/WritingExam";

export const metadata = { title: "Writing imtihoni" };

type SearchParams = Record<string, string | string[] | undefined>;

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const ids = [sp.w1, sp.w2].filter((x): x is string => typeof x === "string");
  const tasks = ids.map((id) => writingPrompts.find((p) => p.id === id)).filter((p) => p !== undefined);
  if (!tasks.length) notFound();
  return <WritingExam tasks={tasks} backHref="/mocks" />;
}
