import Link from "next/link";
import { BRAND } from "@/lib/brand";

/** Logotip: siyoh kvadrat ichida harf, burchakda qizil nuqta — band "ko'tarilishi" belgisi. */
export function Logo({ href = "/", invert = false }: { href?: string; invert?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-2.5 ${invert ? "text-white" : "text-ink-900"}`}>
      <span className={`relative grid h-8 w-8 place-items-center rounded-lg font-display text-lg font-extrabold ${invert ? "bg-white text-ink-900" : "bg-ink-900 text-white"}`}>
        {BRAND.name[0]}
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-red-500" />
      </span>
      <span className="font-display text-xl font-extrabold tracking-tight">{BRAND.name}</span>
    </Link>
  );
}
