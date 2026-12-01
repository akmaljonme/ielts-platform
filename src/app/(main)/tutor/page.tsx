import { TutorChat } from "@/components/TutorChat";

export const metadata = { title: "AI Ustoz" };

export default function Page() {
  return (
    <div className="mx-auto flex h-[calc(100vh-10rem)] max-w-3xl flex-col px-4 py-6 lg:h-screen">
      <div className="mb-4 flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/icons/ai-tutor.webp" alt="" className="h-14 w-14 shrink-0 object-contain" />
        <div>
          <h1 className="text-xl font-bold">AI Ustoz</h1>
          <p className="text-sm text-ink-500">Shaxsiy IELTS o&apos;qituvchingiz — 24/7, o&apos;zbek tilida</p>
        </div>
      </div>
      <div className="card min-h-0 flex-1 overflow-hidden">
        <TutorChat />
      </div>
    </div>
  );
}
