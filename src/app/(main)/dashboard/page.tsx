import { studyCatalog } from "@/lib/study-catalog";
import { IeltsHome } from "@/components/home/IeltsHome";
import { hubData } from "@/content";

export const metadata = { title: "Bosh sahifa" };

/** Mashqlar ro'yxati (faqat nom va manzil — savol va javoblarsiz) brauzerga beriladi. */
function exercises(skill: "reading" | "listening") {
  const d = hubData(skill);
  return [
    ...d.drills.map((x) => ({ id: x.id, type: x.type as string, title: x.title, href: `/${skill}/types/${x.id}` })),
    ...d.units.map((x) => ({ id: x.id, title: x.title, href: `/${skill}/${skill === "reading" ? "passages" : "sections"}/${x.id}` })),
  ];
}

export default function Page() {
  return <IeltsHome catalog={studyCatalog()} exercises={{ reading: exercises("reading"), listening: exercises("listening") }} />;
}
