"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "./skills";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { TutorWidget } from "./TutorWidget";

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const active = (href: string) => path === href || path.startsWith(href + "/");
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b-[1.5px] border-ink-900 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
          <Logo href="/dashboard" />
          <nav className="hidden flex-1 items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition",
                  active(n.href) ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-ink-100 hover:text-ink-900",
                )}
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="chip hidden border border-ink-900 bg-amber-300 text-ink-900 sm:inline-flex">Demo</span>
            <div className="grid h-9 w-9 place-items-center rounded-lg border-[1.5px] border-ink-900 bg-white text-sm font-bold">U</div>
          </div>
        </div>
      </header>
      <main className="flex-1 pb-24 lg:pb-10">{children}</main>
      {/* Mobil pastki navigatsiya */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-7 border-t-[1.5px] border-ink-900 bg-white lg:hidden">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={cn("flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium", active(n.href) ? "bg-ink-900 text-white" : "text-ink-500")}
          >
            <n.icon className="h-5 w-5" />
            {n.label}
          </Link>
        ))}
      </nav>
      {!path.startsWith("/tutor") && <TutorWidget />}
    </div>
  );
}

export function PageHeader({ eyebrow, title, desc, children }: { eyebrow?: string; title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <div className="eyebrow mb-2 inline-block rounded bg-ink-900 px-2 py-1 text-white">{eyebrow}</div>}
        <h1 className="h-section">{title}</h1>
        {desc && <p className="mt-2 max-w-2xl text-ink-600">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10", className)}>{children}</div>;
}
