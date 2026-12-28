"use client";
import Link from "next/link";
import { useSite } from "@/lib/site.client";
import { BRAND } from "@/lib/brand";

/** Logotip: sozlamalarda rasm berilgan bo'lsa — rasm, aks holda qalin so'z belgisi (oxirgi bo'g'in rangli). */
export function Logo({ href = "/", invert = false }: { href?: string; invert?: boolean }) {
  const { name, logoUrl } = useSite();
  const cut = Math.max(name.length - 2, 1);
  return (
    <Link href={href} aria-label={name} className={`display relative block w-fit text-[26px] ${invert ? "text-white" : "text-ink-900"}`}>
      {/* Qishki mavsumda (html[data-season=winter]) birinchi harf ustida Qorbobo qalpog'i */}
      <img src="/winter/hat.webp" alt="" aria-hidden loading="lazy" decoding="async" width={160} height={140} className="logo-hat" />
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt={name} className="h-[1.35em] w-auto max-w-[9em] object-contain" />
      ) : (
        <span className="flex items-center gap-[0.3em]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BRAND.markUrl} alt="" aria-hidden width={128} height={128} className="h-[1.2em] w-[1.2em]" />
          <span>
            {name.slice(0, cut)}
            <span className="text-brand-600">{name.slice(cut)}</span>
          </span>
        </span>
      )}
    </Link>
  );
}
