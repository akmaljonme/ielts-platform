"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NAV, SAT_NAV } from "./skills";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/storage";
import { TutorWidget } from "./TutorWidget";

export type Exam = "ielts" | "sat";

/** Hozirgi imtihon: /sat ostida — SAT; umumiy sahifalarda (lug'at, ustoz) — oxirgi tanlangani. */
export function useExam(): [Exam, (e: Exam) => void] {
  const path = usePathname();
  const [stored, setStored] = useStore<Exam>("exam", "ielts");
  const shared = path.startsWith("/vocab") || path.startsWith("/tutor");
  const exam: Exam = path.startsWith("/sat") ? "sat" : shared ? stored : "ielts";
  return [exam, setStored];
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [exam, setExam] = useExam();
  const nav = exam === "sat" ? SAT_NAV : NAV;
  const active = (n: { href: string; exact?: boolean }) => (n.exact ? path === n.href : path === n.href || path.startsWith(n.href + "/"));
  const switchTo = (e: Exam) => {
    setExam(e);
    router.push(e === "sat" ? "/sat" : "/dashboard");
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-5">
        <div className="glass mx-auto flex h-14 max-w-7xl items-center gap-4 rounded-full pl-5 pr-2.5">
          <Logo href={exam === "sat" ? "/sat" : "/dashboard"} />
          {/* IELTS / SAT almashtirgich */}
          <div className="flex rounded-full bg-ink-900/[0.07] p-0.5 text-xs font-semibold">
            {(["ielts", "sat"] as const).map((e) => (
              <button
                key={e}
                onClick={() => switchTo(e)}
                className={cn("rounded-full px-3 py-1.5 uppercase tracking-wide transition", exam === e ? "bg-white text-ink-900 shadow-sm" : "text-ink-500 hover:text-ink-900")}
              >
                {e}
              </button>
            ))}
          </div>
          <nav className="hidden flex-1 items-center gap-0.5 lg:flex">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition",
                  active(n) ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-white/70 hover:text-ink-900",
                )}
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="chip hidden bg-amber-400/30 text-amber-900 sm:inline-flex">Demo</span>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-white/80 text-sm font-semibold shadow-sm">U</div>
          </div>
        </div>
      </header>
      <main className="flex-1 pb-28 lg:pb-10">{children}</main>
      {/* Mobil pastki navigatsiya */}
      <nav className="fixed inset-x-3 bottom-3 z-30 lg:hidden">
        <div className="glass flex justify-between rounded-full p-1.5">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-label={n.label}
              className={cn("grid h-11 flex-1 place-items-center rounded-full transition", active(n) ? "bg-ink-900 text-white" : "text-ink-500")}
            >
              <n.icon className="h-5 w-5" />
            </Link>
          ))}
        </div>
      </nav>
      {!path.startsWith("/tutor") && <TutorWidget />}
    </div>
  );
}

export function PageHeader({ eyebrow, title, desc, children }: { eyebrow?: string; title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <div className="eyebrow mb-2 text-ink-500">{eyebrow}</div>}
        <h1 className="h-section">{title}</h1>
        {desc && <p className="mt-3 max-w-2xl text-ink-600">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10", className)}>{children}</div>;
}
