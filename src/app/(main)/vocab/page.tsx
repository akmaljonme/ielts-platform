import { catalog } from "@/content/vocab-catalog";
import { VocabHub } from "@/components/VocabHub";

export const metadata = { title: "Lug'at" };

export default function Page() {
  return <VocabHub topics={catalog.map((t) => ({ id: t.id, title: t.title, titleUz: t.titleUz, icon: t.icon, count: t.words.length, packs: !t.article.title }))} />;
}
