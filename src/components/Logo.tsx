import Link from "next/link";
import { BRAND } from "@/lib/brand";

/** Logotip: uch rangli nuqta (palitra) + serif so'z belgisi. */
export function Logo({ href = "/", invert = false }: { href?: string; invert?: boolean }) {
  return (
    <Link href={href} className={`flex items-center gap-2.5 ${invert ? "text-white" : "text-ink-900"}`}>
      <span className="relative block h-7 w-7">
        <span className="absolute left-0 top-0 h-4 w-4 rounded-full bg-brand-500/90 mix-blend-multiply" />
        <span className="absolute right-0 top-0.5 h-4 w-4 rounded-full bg-red-500/90 mix-blend-multiply" />
        <span className="absolute bottom-0 left-1.5 h-4 w-4 rounded-full bg-amber-500/90 mix-blend-multiply" />
      </span>
      <span className="font-display text-[22px] leading-none">{BRAND.name}</span>
    </Link>
  );
}
