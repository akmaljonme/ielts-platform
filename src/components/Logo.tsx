import Link from "next/link";
import { BRAND } from "@/lib/brand";

/** Logotip: siyoh kvadrat + palitraning uch rangi kichik nuqta ko'rinishida. */
export function Logo({ href = "/", invert = false }: { href?: string; invert?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-2.5 ${invert ? "text-white" : "text-ink-900"}`}>
      <span className={`grid h-8 w-8 place-items-center rounded-lg text-sm font-bold ${invert ? "bg-white text-ink-900" : "bg-ink-900 text-white"}`}>{BRAND.name[0]}</span>
      <span className="text-lg font-semibold tracking-tight">{BRAND.name}</span>
      <span className="flex gap-0.5" aria-hidden>
        <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      </span>
    </Link>
  );
}
