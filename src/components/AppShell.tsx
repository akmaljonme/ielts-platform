"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MessageSquareText } from "lucide-react";
import { NAV, SAT_NAV } from "./skills";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { useProfile, useStore } from "@/lib/storage";

export type Exam = "ielts" | "sat";

/** Hozirgi imtihon: /sat ostida — SAT; umumiy sahifalarda — oxirgi tanlangani. */
export function useExam(): [Exam, (e: Exam) => void] {
  const path = usePathname();
  const [stored, setStored] = useStore<Exam>("exam", "ielts");
  const shared = ["/vocab", "/tutor", "/progress", "/profile"].some((p) => path.startsWith(p));
  const exam: Exam = path.startsWith("/sat") ? "sat" : shared ? stored : "ielts";
  return [exam, setStored];
}

function ExamSwitch({ exam, onSwitch }: { exam: Exam; onSwitch: (e: Exam) => void }) {
  return (
    <div className="grid grid-cols-2 rounded-lg bg-ink-100 p-1 text-xs font-semibold">
      {(["ielts", "sat"] as const).map((e) => (
        <button
          key={e}
          onClick={() => onSwitch(e)}
          className={cn("rounded-md px-4 py-1.5 uppercase tracking-wide transition", exam === e ? "bg-white text-ink-900 shadow-sm" : "text-ink-500 hover:text-ink-800")}
        >
          {e}
        </button>
      ))}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [exam, setExam] = useExam();
  const [profile] = useProfile();
  const all = exam === "sat" ? SAT_NAV : NAV;
  const nav = all.filter((n) => n.href !== "/tutor");
  const active = (n: { href: string; exact?: boolean }) => (n.exact ? path === n.href : path === n.href || path.startsWith(n.href + "/"));
  const switchTo = (e: Exam) => {
    setExam(e);
    router.push(e === "sat" ? "/sat" : "/dashboard");
  };
  const home = exam === "sat" ? "/sat" : "/dashboard";
  const name = profile.name.trim() || "O'quvchi";

  return (
    <div className="min-h-screen">
      {/* ---------- Yon panel (kompyuter) ---------- */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-ink-200 bg-white p-4 lg:flex">
        <div className="px-2 pb-5 pt-1">
          <Logo href={home} />
        </div>
        <ExamSwitch exam={exam} onSwitch={switchTo} />
        <nav className="mt-5 flex flex-col gap-0.5">
          {nav.map((n) => {
            const on = active(n);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  on ? "bg-ink-100 text-ink-900" : "text-ink-600 hover:bg-ink-50 hover:text-ink-900",
                )}
              >
                <n.icon className={cn("h-[18px] w-[18px]", on ? "text-ink-900" : "text-ink-400")} />
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2">
          <Link
            href="/tutor"
            className={cn(
              "flex items-center gap-3 rounded-xl border p-3 transition-colors",
              path.startsWith("/tutor") ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-ink-50 hover:border-ink-300",
            )}
          >
            <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", path.startsWith("/tutor") ? "bg-white/15" : "bg-amber-300 text-ink-900")}>
              <MessageSquareText className="h-[18px] w-[18px]" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-sm font-semibold">AI Ustoz</span>
              <span className={cn("block truncate text-xs", path.startsWith("/tutor") ? "text-white/70" : "text-ink-500")}>Savolingizni so&apos;rang</span>
            </span>
          </Link>
          <Link href="/profile" className={cn("flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-ink-50", path.startsWith("/profile") && "bg-ink-100")}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink-900 text-sm font-semibold uppercase text-white">{name[0]}</span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-medium">{name}</span>
              <span className="block text-xs text-ink-500">Profil</span>
            </span>
          </Link>
        </div>
      </aside>

      {/* ---------- Yuqori panel (telefon) ---------- */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-ink-200 bg-white px-4 lg:hidden">
        <Logo href={home} />
        <ExamSwitch exam={exam} onSwitch={switchTo} />
      </header>

      <main className="pb-24 lg:pb-10 lg:pl-60">{children}</main>

      {/* ---------- Pastki navigatsiya (telefon) ---------- */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-ink-200 bg-white px-1 pb-[env(safe-area-inset-bottom)] lg:hidden">
        {all.map((n) => {
          const on = active(n);
          return (
            <Link key={n.href} href={n.href} aria-label={n.label} className={cn("flex flex-1 flex-col items-center gap-0.5 py-2.5", on ? "text-ink-900" : "text-ink-400")}>
              <n.icon className="h-5 w-5" strokeWidth={on ? 2.4 : 1.8} />
              <span className={cn("h-1 w-1 rounded-full", on ? "bg-red-500" : "bg-transparent")} />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function PageHeader({ eyebrow, title, desc, children }: { eyebrow?: string; title: string; desc?: string; children?: React.ReactNode; image?: string; imageAlt?: string }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="eyebrow mb-2 text-ink-500">{eyebrow}</div>}
        <h1 className="h-section">{title}</h1>
        {desc && <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-ink-600">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10", className)}>{children}</div>;
}
