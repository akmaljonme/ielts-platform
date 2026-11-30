"use client";
import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquareText } from "lucide-react";
import { NAV, SAT_NAV } from "./skills";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { useProfile, useStore } from "@/lib/storage";
import { useUser } from "@/lib/account";
import { ThemeToggle } from "./ThemeToggle";

export type Exam = "ielts" | "sat";

const SHARED = ["/videos", "/pro", "/vocab", "/tutor", "/progress", "/profile"];

/** Hozirgi imtihon: /sat ostida — SAT; umumiy sahifalarda — oxirgi tanlangani. */
export function useExam(): [Exam, (e: Exam) => void] {
  const path = usePathname();
  const [stored, setStored] = useStore<Exam>("exam", "ielts");
  const shared = SHARED.some((p) => path.startsWith(p));
  const fromPath: Exam | null = shared ? null : path.startsWith("/sat") ? "sat" : "ielts";
  // Imtihonga xos sahifaga kirilganda tanlov eslab qolinadi (umumiy sahifalar shunga qaraydi)
  useEffect(() => {
    if (fromPath && fromPath !== stored) setStored(fromPath);
  }, [fromPath, stored, setStored]);
  return [fromPath ?? stored, setStored];
}

/** IELTS / SAT almashtirgich. Havola bo'lgani uchun sahifa oldindan yuklanadi va bosilganda darhol belgilanadi. */
function ExamSwitch({ exam, onSwitch, dark }: { exam: Exam; onSwitch: (e: Exam) => void; dark?: boolean }) {
  const [pending, setPending] = useState<Exam | null>(null);
  const shown = pending && pending !== exam ? pending : exam;
  return (
    <div className={cn("grid grid-cols-2 rounded-full p-1 text-xs font-bold", dark ? "bg-white/10" : "bg-ink-100")}>
      {(["ielts", "sat"] as const).map((e) => (
        <Link
          key={e}
          href={e === "sat" ? "/sat" : "/dashboard"}
          prefetch
          onClick={() => {
            setPending(e);
            onSwitch(e);
          }}
          aria-current={shown === e ? "page" : undefined}
          className={cn(
            "rounded-full px-4 py-1.5 text-center uppercase tracking-wide transition-colors",
            shown === e ? "bg-amber-500 text-ink-900" : dark ? "text-white/60 hover:text-white" : "text-ink-500 hover:text-ink-900",
          )}
        >
          {e}
        </Link>
      ))}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [exam, setExam] = useExam();
  const [profile] = useProfile();
  const user = useUser();
  const all = exam === "sat" ? SAT_NAV : NAV;
  const nav = all.filter((n) => n.href !== "/tutor");
  const active = (n: { href: string; exact?: boolean }) => (n.exact ? path === n.href : path === n.href || path.startsWith(n.href + "/"));
  const switchTo = (e: Exam) => setExam(e);
  const home = exam === "sat" ? "/sat" : "/dashboard";
  const name = profile.name.trim() || "O'quvchi";
  const onTutor = path.startsWith("/tutor");

  return (
    <div className="min-h-screen bg-ink-100">
      {/* ---------- Yon panel (kompyuter): siyoh blok ---------- */}
      <aside className="fixed inset-y-3 left-3 z-30 hidden w-60 flex-col rounded-[28px] bg-ink-900 p-4 text-white lg:flex">
        <div className="flex items-center justify-between pb-5 pl-2 pt-1">
          <Logo href={home} invert />
          <ThemeToggle onDark />
        </div>
        <ExamSwitch exam={exam} onSwitch={switchTo} dark />
        <nav className="mt-4 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto [scrollbar-width:none]">
          {nav.map((n, i) => {
            const on = active(n);
            return (
              <Fragment key={n.href}>
                {n.group && n.group !== nav[i - 1]?.group && <div className="px-3 pb-1.5 pt-4 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/35">{n.group}</div>}
                {!n.group && nav[i - 1]?.group && <div className="mx-3 my-2.5 border-t border-white/10" />}
                <Link
                  href={n.href}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl p-1.5 pr-4 text-sm font-bold transition-colors",
                    on ? "bg-white text-ink-900" : "text-white/75 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: n.color, color: "#ffffff" }}>
                    <n.icon className="h-[17px] w-[17px]" strokeWidth={2.4} />
                  </span>
                  {n.label}
                </Link>
              </Fragment>
            );
          })}
        </nav>

        <div className="mt-3 shrink-0 space-y-2">
          <Link href="/tutor" className={cn("flex items-center gap-3 rounded-[20px] p-3 transition-colors", onTutor ? "bg-white text-ink-900" : "bg-amber-500 text-ink-900 hover:bg-amber-400")}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink-900 text-white">
              <MessageSquareText className="h-[18px] w-[18px]" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-sm font-bold">AI Ustoz</span>
              <span className="block truncate text-xs font-medium opacity-70">Savolingizni so&apos;rang</span>
            </span>
          </Link>
          <Link href={user === null ? "/login" : "/profile"} className={cn("flex items-center gap-3 rounded-full p-1.5 pr-4 transition-colors hover:bg-white/10", path.startsWith("/profile") && "bg-white/10")}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-red-500 text-sm font-bold uppercase text-ink-900">{name[0]}</span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold">{name}</span>
              <span className="block truncate text-xs text-white/50">{user === null ? "Kirish — natijalarni saqlash" : (user?.email ?? "Profil")}</span>
            </span>
          </Link>
        </div>
      </aside>

      {/* ---------- Yuqori panel (telefon) ---------- */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-ink-900 px-4 lg:hidden">
        <Logo href={home} invert />
        <div className="flex items-center gap-2">
          <ExamSwitch exam={exam} onSwitch={switchTo} dark />
          <ThemeToggle onDark />
          <Link href={user === null ? "/login" : "/profile"} aria-label={user === null ? "Kirish" : "Profil"} className="grid h-9 w-9 place-items-center rounded-full bg-red-500 text-sm font-bold uppercase text-ink-900">
            {name[0]}
          </Link>
        </div>
      </header>

      <main className="pb-24 lg:pb-6 lg:pl-[264px]">{children}</main>

      {/* ---------- Pastki navigatsiya (telefon) ---------- */}
      <nav className="fixed inset-x-2 bottom-2 z-30 flex gap-1 overflow-x-auto rounded-full bg-ink-900 p-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] [scrollbar-width:none] lg:hidden">
        {all.map((n) => {
          const on = active(n);
          return (
            <Link key={n.href} href={n.href} aria-label={n.label} className={cn("grid h-10 min-w-11 flex-1 place-items-center rounded-full transition-colors", on ? "bg-amber-500 text-ink-900" : "text-white/60")}>
              <n.icon className="h-5 w-5" />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function PageHeader({ eyebrow, title, desc, children }: { eyebrow?: string; title: string; desc?: string; children?: React.ReactNode; image?: string; imageAlt?: string }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="eyebrow mb-2 text-red-600">{eyebrow}</div>}
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        {desc && <p className="mt-3 max-w-2xl text-[15px] font-medium leading-relaxed text-ink-600">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-8", className)}>{children}</div>;
}
