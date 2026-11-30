"use client";
import Link from "next/link";
import { Mic } from "lucide-react";
import { speakingMocks } from "@/content/speaking";
import { useHidden } from "@/lib/hidden";

/** Speaking mock testlar ro'yxati (admin o'chirganlari ko'rsatilmaydi). */
export function SpeakingMockList() {
  const hidden = useHidden();
  const list = speakingMocks.filter((m) => !hidden.has(m.id));
  if (!list.length) return null;
  return (
    <>
      <h2 className="mb-1 text-xl font-bold">Speaking mock testlar</h2>
      <p className="mb-4 text-sm text-ink-600">Part 1, 2, 3 — haqiqiy imtihon tartibida. Javoblaringiz avtomatik yozib olinadi va saqlanadi.</p>
      <div className="grid gap-3 md:grid-cols-3">
        {list.map((m) => (
          <Link key={m.id} href={`/speaking/mock/${m.id}`} className="card group p-5 transition hover:-translate-y-0.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-ink-100">
              <Mic className="h-5 w-5" />
            </div>
            <div className="mt-3 font-semibold">{m.title}</div>
            <div className="mt-1 line-clamp-2 text-sm text-ink-600">{m.part2.cue}</div>
            <div className="mt-3 text-xs text-ink-500">~12-14 daqiqa</div>
          </Link>
        ))}
      </div>
    </>
  );
}
