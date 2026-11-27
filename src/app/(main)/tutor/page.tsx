import { TutorChat } from "@/components/TutorChat";
import { MessageSquareText } from "lucide-react";

export const metadata = { title: "AI Ustoz" };

export default function Page() {
  return (
    <div className="mx-auto flex h-[calc(100vh-4rem-5rem)] max-w-3xl flex-col px-4 py-6 lg:h-[calc(100vh-4rem)]">
      <div className="mb-4 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl border-[1.5px] border-ink-900 bg-amber-300">
          <MessageSquareText className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold">AI Ustoz</h1>
          <p className="text-sm text-ink-500">Shaxsiy IELTS o&apos;qituvchingiz — 24/7, o&apos;zbek tilida</p>
        </div>
      </div>
      <div className="card min-h-0 flex-1 overflow-hidden bg-ink-50">
        <TutorChat />
      </div>
    </div>
  );
}
