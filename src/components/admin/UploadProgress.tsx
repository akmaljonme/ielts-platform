"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import type { UploadProgress as P } from "@/lib/audio-upload";

const mb = (n: number) => (n / 1024 / 1024).toFixed(1);

/** Audio yuklanayotganda ko'rinadigan katta ko'rsatkich: foiz, MB va taxminiy qolgan vaqt. */
export function UploadProgress({ p, name }: { p: P; name?: string }) {
  const started = useRef<number | null>(null);
  const [eta, setEta] = useState<string | null>(null);

  // Yuklash bosqichi boshlanganda vaqt hisobi qaytadan boshlanadi (siqish vaqti qo'shilmasin)
  const phase = useRef(p.phase);
  useEffect(() => {
    if (phase.current !== p.phase) {
      phase.current = p.phase;
      started.current = null;
    }
    started.current ??= Date.now();
    const sec = (Date.now() - started.current) / 1000;
    let on = true;
    void Promise.resolve().then(() => {
      if (!on) return;
      if (p.phase === "read" || p.phase === "compress") return setEta(null);
      if (sec < 3 || p.loaded <= 0 || p.pct >= 100) return setEta(null);
      const left = Math.round(((p.total - p.loaded) / p.loaded) * sec);
      setEta(left >= 90 ? `≈ ${Math.round(left / 60)} daqiqa qoldi` : `≈ ${Math.max(left, 1)} soniya qoldi`);
    });
    return () => {
      on = false;
    };
  }, [p.loaded, p.total, p.pct, p.phase]);

  return (
    <div role="status" aria-live="polite" className="mt-3 rounded-2xl border-2 border-[var(--accent)] bg-[var(--glass-strong)] p-4">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-extrabold text-ink-900">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" />{" "}
            {p.phase === "read" ? "Katta fayl — siqish uchun o'qilmoqda…" : p.phase === "compress" ? "Katta fayl — siqilmoqda (1/2)" : p.pct >= 100 ? "Yakunlanmoqda…" : "Audio yuklanmoqda"}
          </div>
          {name && <div className="mt-0.5 truncate text-xs text-ink-600">{name}</div>}
        </div>
        <div className="num shrink-0 text-4xl leading-none tabular-nums text-ink-900">{p.pct}%</div>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-ink-200" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.pct}>
        <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${Math.max(p.pct, 2)}%`, backgroundImage: "var(--btn-grad)" }} />
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-x-4 text-xs font-semibold text-ink-600">
        <span className="tabular-nums">
          {p.phase === "read" || p.phase === "compress" ? `Asl hajm: ${mb(p.total)} MB — sifati nutq uchun yetarli qilib kichraytiriladi` : `${mb(p.loaded)} / ${mb(p.total)} MB`}
        </span>
        <span>{p.phase === "read" ? "Bir oz kuting…" : (eta ?? "Sahifani yopmang")}</span>
      </div>
    </div>
  );
}
