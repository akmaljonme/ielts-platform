import Link from "next/link";
import { CustomList } from "@/components/CustomList";
import { ArrowRight, AudioLines, Mic, PlayCircle, Video } from "lucide-react";
import { shadowingClips, speakingMocks } from "@/content";
import { Container, PageHeader } from "@/components/AppShell";
import { BRAND } from "@/lib/brand";
import { isVideoFile, toEmbed } from "@/lib/utils";

export const metadata = { title: "Speaking" };

export default function Page() {
  const accents = [
    { key: "american", label: "🇺🇸 American accent" },
    { key: "british", label: "🇬🇧 British accent" },
  ] as const;
  return (
    <Container>
      <PageHeader eyebrow="Speaking" title="Speaking — shadowing va mock" desc="Talaffuzni shadowing bilan yaxshilang, so'ng to'liq speaking mock'da javoblaringizni yozib oling va saqlang.">
        <Link href="/speaking/recordings" className="btn-secondary">
          <AudioLines className="h-4 w-4" /> Yozuvlarim
        </Link>
      </PageHeader>

      <h2 className="mb-1 text-xl font-bold">Shadowing</h2>
      <p className="mb-4 text-sm text-ink-600">Namunani tinglang → skriptga qarab takrorlang → o&apos;z ovozingizni yozib, namuna bilan solishtiring.</p>

      <div className="card mb-6 overflow-hidden">
        {BRAND.shadowingIntroVideo ? (
          <div className="aspect-video">
            {isVideoFile(BRAND.shadowingIntroVideo) ? (
              <video src={BRAND.shadowingIntroVideo} controls className="h-full w-full" />
            ) : (
              <iframe src={toEmbed(BRAND.shadowingIntroVideo)} className="h-full w-full" allowFullScreen title="Shadowing qanday qilinadi" />
            )}
          </div>
        ) : (
          <div className="flex items-center gap-4 bg-amber-400/25 p-5">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink-900 text-white">
              <Video className="h-6 w-6" />
            </div>
            <div>
              <div className="font-semibold">Shadowing&apos;ni qanday to&apos;g&apos;ri qilish kerak?</div>
              <div className="text-sm text-ink-800">Video qo&apos;llanma tez orada shu yerda paydo bo&apos;ladi.</div>
            </div>
          </div>
        )}
      </div>

      <div className="mb-12 grid gap-6 lg:grid-cols-2">
        {accents.map((a) => (
          <div key={a.key}>
            <div className="mb-2 font-semibold">{a.label}</div>
            <div className="space-y-2">
              {shadowingClips
                .filter((c) => c.accent === a.key)
                .map((c) => (
                  <Link key={c.id} href={`/speaking/shadowing/${c.id}`} className="card group flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:bg-white/75">
                    <PlayCircle className="h-9 w-9 shrink-0 text-teal-500" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">{c.title}</div>
                      <div className="text-xs text-ink-500">
                        {c.level} · {c.script.length} gap · {c.videoUrl ? "video" : "AI ovoz"}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-ink-600" />
                  </Link>
                ))}
            </div>
          </div>
        ))}
      </div>

      <h2 className="mb-1 text-xl font-bold">Speaking mock testlar</h2>
      <p className="mb-4 text-sm text-ink-600">Part 1, 2, 3 — haqiqiy imtihon tartibida. Javoblaringiz avtomatik yozib olinadi va saqlanadi.</p>
      <div className="grid gap-3 md:grid-cols-3">
        {speakingMocks.map((m) => (
          <Link key={m.id} href={`/speaking/mock/${m.id}`} className="card group p-5 transition hover:-translate-y-0.5 hover:bg-white/75">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-teal-600">
              <Mic className="h-5 w-5" />
            </div>
            <div className="mt-3 font-semibold">{m.title}</div>
            <div className="mt-1 line-clamp-2 text-sm text-ink-600">{m.part2.cue}</div>
            <div className="mt-3 text-xs text-ink-500">~12-14 daqiqa</div>
          </Link>
        ))}
      </div>
      <CustomList kind="speaking" className="mt-12" />
    </Container>
  );
}
