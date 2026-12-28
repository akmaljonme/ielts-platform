"use client";
import { useSite } from "@/lib/site.client";
import { IdrokMark } from "./IdrokMark";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

/** Kontent yuklanguncha uning o'rnida turadigan kulrang, yaltirab turadigan blok. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skeleton rounded-2xl", className)} />;
}

/** Kartalar ro'yxati uchun skelet (video darslar, testlar, tariflar). */
export function SkeletonCards({ n = 3, className, card = "h-44" }: { n?: number; className?: string; card?: string }) {
  return (
    <div role="status" aria-label="Yuklanmoqda" className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="card space-y-3 p-5">
          <Skeleton className={cn("w-full", card === "h-44" ? "h-24" : card)} />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

/** Butun sahifa skeleti: sarlavha + bloklar. Sahifa kodi va ma'lumoti kelguncha ko'rinadi. */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Sahifa yuklanmoqda" className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-8">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="mt-3 h-11 w-72 max-w-full" />
      <Skeleton className="mt-4 h-4 w-[30rem] max-w-full" />
      <div className="mt-8 grid gap-4 lg:grid-cols-12">
        <Skeleton className="h-72 rounded-[28px] lg:col-span-8" />
        <div className="grid gap-4 lg:col-span-4">
          <Skeleton className="h-40 rounded-[28px]" />
          <Skeleton className="h-28 rounded-[28px]" />
        </div>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-44 rounded-[26px]" />
        ))}
      </div>
    </div>
  );
}

/** To'liq ekranli brend yuklagich: hisob tekshirilayotganda va test tayyorlanayotganda. */
export function BrandLoader({ label = "Yuklanmoqda…" }: { label?: string }) {
  const { name } = useSite();
  return (
    <div role="status" className="grid min-h-screen place-items-center p-6">
      <div className="flex flex-col items-center gap-5">
        <IdrokMark variant="loader" className="h-20 w-20" />
        <div className="display text-4xl text-ink-900">
          {name.slice(0, -2)}
          <span className="text-brand-600">{name.slice(-2)}</span>
        </div>
        <div className="text-sm font-semibold text-ink-500">{label}</div>
      </div>
    </div>
  );
}

function Bar() {
  const path = usePathname();
  const query = useSearchParams().toString();
  const [busy, setBusy] = useState(false);

  // Yangi sahifa ochildi — chiziq tugaydi
  useEffect(() => {
    let on = true;
    void Promise.resolve().then(() => on && setBusy(false));
    return () => {
      on = false;
    };
  }, [path, query]);

  // Ichki havola bosildi — chiziq boshlanadi
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      setBusy(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Navigatsiya bekor bo'lsa (masalan, xato) chiziq abadiy qolmasin
  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => setBusy(false), 8000);
    return () => clearTimeout(t);
  }, [busy]);

  return <div aria-hidden className={cn("nav-progress", busy && "is-busy")} />;
}

/** Sahifalar orasida o'tishda ekran tepasida yuguradigan ingichka chiziq. */
export function NavProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}

/**
 * Escape tugmasi eng ustidagi ochiq oynani (aria-modal) yopadi: uning fonini bosish bilan bir xil ish qiladi.
 * Oynalar har xil komponentlarda bo'lgani uchun bitta umumiy tinglovchi ishlatiladi.
 */
export function EscapeCloses() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const top = [...document.querySelectorAll<HTMLElement>('[aria-modal="true"]')].pop();
      top?.click();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
