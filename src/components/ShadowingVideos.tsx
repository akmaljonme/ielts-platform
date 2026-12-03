"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, Video } from "lucide-react";
import { useVideoClips } from "@/lib/shadowing";
import { Shadowing } from "./Shadowing";

/** Speaking sahifasida: admin qo'shgan videoli shadowing kliplari. Bo'lmasa, hech narsa ko'rsatmaydi. */
export function ShadowingVideoList() {
  const clips = useVideoClips();
  if (!clips?.length) return null;
  return (
    <div className="mb-8">
      <div className="mb-2 flex items-center gap-2 font-semibold"><Video className="h-4 w-4 text-teal-600" /> Native speaker videolari</div>
      <div className="grid gap-2 sm:grid-cols-2">
        {clips.map((c) => (
          <Link key={c.id} href={`/speaking/video?id=${c.id}`} className="card group flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:bg-white/75">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink-900 text-white"><Video className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{c.title}</div>
              <div className="truncate text-xs text-ink-500">{c.accent === "american" ? "American" : "British"} · {c.level} · {c.script.length} gap{c.speaker ? ` · ${c.speaker}` : ""}</div>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-ink-600" />
          </Link>
        ))}
      </div>
    </div>
  );
}

/** /speaking/video?id=... — bitta videoli klip */
export function ShadowingVideoPage() {
  const id = useSearchParams().get("id") ?? "";
  const clips = useVideoClips(id || "-");
  if (clips === null) return <div className="grid h-60 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-ink-500" /></div>;
  if (!clips[0])
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-lg font-bold">Video topilmadi</p>
        <p className="mt-1 text-sm text-ink-600">U o&apos;chirilgan yoki yashirilgan bo&apos;lishi mumkin.</p>
        <Link href="/shadowing" className="btn-primary mt-4">Shadowing bo&apos;limiga qaytish</Link>
      </div>
    );
  return <Shadowing clip={clips[0]} />;
}
