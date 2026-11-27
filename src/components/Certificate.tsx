"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, ZoomIn } from "lucide-react";

/** Natija kartasidagi sertifikat rasmi: kichik ko'rinish, bosilganda to'liq ekranda ochiladi. */
export function Certificate({ src, name, disabled }: { src: string; name: string; disabled?: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => setOpen(true)}
        aria-label={`${name} sertifikatini kattalashtirish`}
        className="group/cert relative mt-4 block aspect-[10/7] w-full overflow-hidden rounded-2xl border border-ink-900/15 bg-black/30"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`${name} — sertifikat`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover/cert:scale-105" />
        <span className="absolute inset-0 grid place-items-center bg-black/0 transition group-hover/cert:bg-black/45">
          <span className="flex translate-y-2 items-center gap-1.5 rounded-full bg-ink-900 px-3.5 py-2 text-xs font-semibold text-white opacity-0 transition group-hover/cert:translate-y-0 group-hover/cert:opacity-100">
            <ZoomIn className="h-3.5 w-3.5" /> Kattalashtirish
          </span>
        </span>
      </button>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[100] grid place-items-center bg-black/85 p-4 backdrop-blur-md animate-fade-up" onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label={`${name} — sertifikat`}>
            <button onClick={() => setOpen(false)} aria-label="Yopish" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/25">
              <X className="h-5 w-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${name} — sertifikat`} onClick={(e) => e.stopPropagation()} className="max-h-[88vh] max-w-full rounded-2xl shadow-2xl" />
          </div>,
          document.body,
        )}
    </>
  );
}
