import Link from "next/link";
import { CustomList } from "@/components/CustomList";
import { ArrowRight, AudioLines, Video } from "lucide-react";
import { SpeakingMockList } from "@/components/SpeakingMockList";
import { Container, PageHeader } from "@/components/AppShell";

export const metadata = { title: "Speaking" };

export default function Page() {
  return (
    <Container>
      <PageHeader image="/brand/sections/speaking.webp" eyebrow="Speaking" title="Speaking" desc="Talaffuzni shadowing bilan yaxshilang, so'ng to'liq speaking mock'da javoblaringizni yozib oling va saqlang.">
        <Link href="/speaking/recordings" className="btn-secondary">
          <AudioLines className="h-4 w-4" /> Yozuvlarim
        </Link>
      </PageHeader>

      <Link href="/shadowing" className="card group mb-10 flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:bg-white/75">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink-900 text-white"><Video className="h-6 w-6" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold">Shadowing</span>
          <span className="block text-sm text-ink-600">Native speaker videolari va matnlari: tinglang, takrorlang, ovozingizni solishtiring.</span>
        </span>
        <ArrowRight className="h-5 w-5 shrink-0 text-ink-400 transition group-hover:translate-x-0.5 group-hover:text-ink-900" />
      </Link>

      <SpeakingMockList />
      <CustomList kind="speaking" className="mt-12" />
    </Container>
  );
}
