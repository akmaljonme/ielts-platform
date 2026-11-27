"use client";
import { useEffect, useState } from "react";
import { Download, Mic, Trash2 } from "lucide-react";
import { deleteRecording, listRecordings, type Recording } from "@/lib/recordings";
import { fmtTime } from "@/lib/utils";

export function Recordings() {
  const [items, setItems] = useState<(Recording & { url: string })[] | null>(null);
  const load = () => listRecordings().then((r) => setItems(r.map((x) => ({ ...x, url: URL.createObjectURL(x.blob) }))));
  useEffect(() => {
    load();
  }, []);

  if (!items) return <div className="text-sm text-ink-500">Yuklanmoqda...</div>;
  if (!items.length)
    return (
      <div className="card grid place-items-center p-12 text-center text-ink-500">
        <Mic className="mb-2 h-8 w-8" />
        Hali yozuvlar yo&apos;q. Speaking mock yoki shadowing mashqini bajaring.
      </div>
    );

  const groups = new Map<string, typeof items>();
  for (const it of items) groups.set(it.refId, [...(groups.get(it.refId) ?? []), it]);

  return (
    <div className="space-y-5">
      {[...groups.entries()].map(([ref, list]) => (
        <div key={ref} className="card p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="font-semibold">{list[0].title}</div>
              <div className="text-xs text-ink-500">
                {list[0].kind === "shadowing" ? "Shadowing" : "Speaking mock"} · {new Date(list[list.length - 1].at).toLocaleString("uz-UZ")}
              </div>
            </div>
            <span className="chip bg-ink-100 text-ink-600">{list.length} ta yozuv</span>
          </div>
          <div className="space-y-2">
            {[...list].reverse().map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-ink-50 p-3">
                <div className="min-w-0 flex-1 text-sm">
                  <div className="truncate font-medium">{r.label}</div>
                  <div className="text-xs text-ink-500">{fmtTime(r.durationSec)}</div>
                </div>
                <audio controls src={r.url} className="h-9 max-w-full" />
                <a href={r.url} download={`${r.title}-${r.label}.webm`} className="btn-ghost btn-sm" title="Yuklab olish">
                  <Download className="h-4 w-4" />
                </a>
                <button onClick={() => deleteRecording(r.id).then(load)} className="btn-ghost btn-sm text-red-600" title="O'chirish">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
