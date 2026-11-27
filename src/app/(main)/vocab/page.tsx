import { vocabTopics } from "@/content";
import { VocabHub } from "@/components/VocabHub";

export const metadata = { title: "Lug'at" };

export default function Page() {
  return <VocabHub topics={vocabTopics.map((t) => ({ id: t.id, title: t.title, titleUz: t.titleUz, icon: t.icon, count: t.words.length }))} />;
}
