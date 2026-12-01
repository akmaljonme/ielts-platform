import Link from "next/link";
import { BRAND } from "@/lib/brand";

/** Logotip: qalin siqilgan so'z belgisi, oxirgi bo'g'in qizil. */
export function Logo({ href = "/", invert = false }: { href?: string; invert?: boolean }) {
  const name = BRAND.name;
  const cut = Math.max(name.length - 2, 1);
  return (
    <Link href={href} className={`display block text-[26px] ${invert ? "text-white" : "text-ink-900"}`}>
      {name.slice(0, cut)}
      <span className="text-brand-600">{name.slice(cut)}</span>
    </Link>
  );
}
