import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// BANDUP — CRYSTAL FUTURE. Shisha materialining to'rt darajasi (globals.css dagi tokenlar):
// 1 — tiniq (menyu, asboblar), 2 — xira (oddiy kartalar), 3 — kristall (asosiy bloklar), 4 — suzuvchi (oyna, menyu).
export type GlassLevel = 1 | 2 | 3 | 4;
const LEVEL: Record<GlassLevel, string> = { 1: "glass-1", 2: "card", 3: "glass-3", 4: "glass-4" };

/** Shisha karta. `interactive` — ustiga kelganda ko'tariladi. */
export function GlassCard({ level = 2, interactive, className, ...rest }: HTMLAttributes<HTMLDivElement> & { level?: GlassLevel; interactive?: boolean }) {
  return <div className={cn(LEVEL[level], interactive && "glass-hover", className)} {...rest} />;
}

export function GlassButton({ variant = "primary", size = "md", className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost"; size?: "sm" | "md" }) {
  return <button className={cn(variant === "primary" ? "btn-primary" : variant === "secondary" ? "btn-secondary" : "btn-ghost", size === "sm" && "btn-sm", className)} {...rest} />;
}

/** Kiritish maydoni. `error` — xato holati (qizil halqa va matn). */
export function GlassInput({ error, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return (
    <span className="block">
      <input aria-invalid={error ? true : undefined} className={cn("input", error && "input-error", className)} {...rest} />
      {error && <span className="mt-1.5 block text-xs font-medium text-red-600">{error}</span>}
    </span>
  );
}

export function GlassBadge({ tone = "neutral", className, ...rest }: HTMLAttributes<HTMLSpanElement> & { tone?: "neutral" | "blue" | "lavender" | "ice" | "success" }) {
  return <span className={cn("glass-badge", `glass-badge-${tone}`, className)} {...rest} />;
}

/** Suzuvchi oyna: orqa fon xira, panel kirishda yumshoq kattalashadi. Tashqarisi bosilsa yopiladi. */
export function GlassModal({ title, onClose, children, className }: { title?: ReactNode; onClose: () => void; children: ReactNode; className?: string }) {
  return (
    <div className="glass-scrim fixed inset-0 z-50 flex items-end justify-center overflow-y-auto sm:items-center sm:p-5" role="dialog" aria-modal="true" onClick={onClose}>
      <div className={cn("glass-4 w-full max-w-lg rounded-b-none p-6 sm:rounded-b-[28px] sm:p-7", className)} onClick={(e) => e.stopPropagation()}>
        {title !== undefined && (
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="plain-heading text-xl">{title}</h2>
            <button onClick={onClose} aria-label="Yopish" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/70 text-ink-600 hover:text-ink-900"><X className="h-4 w-4" /></button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

/** Ochiladigan menyu paneli (ota element `relative` bo'lishi kerak). */
export function GlassDropdown({ open, align = "left", className, children }: { open: boolean; align?: "left" | "right"; className?: string; children: ReactNode }) {
  if (!open) return null;
  return <div role="menu" className={cn("glass-4 glass-pop absolute top-full z-40 mt-2 min-w-48 rounded-2xl p-1.5", align === "right" ? "right-0" : "left-0", className)}>{children}</div>;
}

/** Kichik izoh: element ustiga kelganda yoki fokusda ko'rinadi. */
export function GlassTooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="glass-tip-wrap relative inline-flex">
      {children}
      <span role="tooltip" className="glass-tip">{label}</span>
    </span>
  );
}

/** Butun sayt orqasidagi yorug'lik muhiti: och fon, muz-ko'k, lavanda va moviy dog'lar. */
export function AmbientBackground() {
  return (
    <div aria-hidden className="ambient">
      <span className="ambient-orb ambient-a" />
      <span className="ambient-orb ambient-b" />
      <span className="ambient-orb ambient-c" />
      <span className="ambient-glow" />
    </div>
  );
}

/**
 * Kristall kompozitsiya (faqat CSS): shisha sharlar va shaffof qatlamlar. Bezak emas —
 * ichiga haqiqiy mahsulot bo'laklari (`children`) qo'yiladi, sharlar chuqurlik beradi.
 */
export function CrystalVisual({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <div className={cn("crystal", className)}>
      <span aria-hidden className="crystal-sphere crystal-s1" />
      <span aria-hidden className="crystal-sphere crystal-s2" />
      <span aria-hidden className="crystal-sphere crystal-s3" />
      <span aria-hidden className="crystal-ring" />
      {children}
    </div>
  );
}
