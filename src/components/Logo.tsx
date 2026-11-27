import Link from "next/link";
import { BRAND } from "@/lib/brand";

/** Logotip: palitraning uch rangi — bir-birini qoplagan uchta nur doirasi. */
export function Logo({ href = "/" }: { href?: string; invert?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 text-ink-900">
      <span className="relative block h-7 w-7">
        <span className="absolute left-0 top-0 h-[18px] w-[18px] rounded-full bg-brand-500 mix-blend-screen" />
        <span className="absolute right-0 top-0.5 h-[18px] w-[18px] rounded-full bg-red-500 mix-blend-screen" />
        <span className="absolute bottom-0 left-[5px] h-[18px] w-[18px] rounded-full bg-amber-500 mix-blend-screen" />
      </span>
      <span className="text-[19px] font-semibold tracking-tight">{BRAND.name}</span>
    </Link>
  );
}
