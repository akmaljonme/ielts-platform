"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MessageSquareText } from "lucide-react";
import { NAV, SAT_NAV } from "./skills";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { useProfile, useStore } from "@/lib/storage";
import { Spotlight } from "./ui/Spotlight";

export type Exam = "ielts" | "sat";

/** Hozirgi imtihon: /sat ostida — SAT; umumiy sahifalarda (lug'at, ustoz) — oxirgi tanlangani. */
export function useExam(): [Exam, (e: Exam) => void] {
  const path = usePathname();
  const [stored, setStored] = useStore<Exam>("exam", "ielts");
  const shared = ["/vocab", "/tutor", "/progress", "/profile"].some((p) => path.startsWith(p));
  const exam: Exam = path.startsWith("/sat") ? "sat" : shared ? stored : "ielts";
  return [exam, setStored];
}

function ExamSwitch({ exam, onSwitch, className }: { exam: Exam; onSwitch: (e: Exam) => void; className?: string }) {
  return (
    <div className={cn("relative grid grid-cols-2 rounded-full bg-black/30 p-1 text-xs font-semibold shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]", className)}>
      <span
        className={cn("absolute inset-y-1 w-[calc(50%-4px)] rounded-full bg-ink-900 shadow-md transition-transform duration-300 ease-out", exam === "sat" ? "translate-x-[calc(100%+4px)]" : "translate-x-0")}
        style={{ left: 4 }}
      />
      {(["ielts", "sat"] as const).map((e) => (
        <button key={e} onClick={() => onSwitch(e)} className={cn("relative z-10 rounded-full px-4 py-1.5 uppercase tracking-wider transition-colors", exam === e ? "text-white" : "text-ink-500 hover:text-ink-800")}>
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
  const nav = (exam === "sat" ? SAT_NAV : NAV).filter((n) => n.href !== "/tutor");
  const mobileNav = exam === "sat" ? SAT_NAV : NAV;
  const active = (n: { href: string; exact?: boolean }) => (n.exact ? path === n.href : path === n.href || path.startsWith(n.href + "/"));
  const switchTo = (e: Exam) => {
    setExam(e);
    router.push(e === "sat" ? "/sat" : "/dashboard");
  };
  const home = exam === "sat" ? "/sat" : "/dashboard";
  const [profile] = useProfile();
  const name = profile.name.trim() || "O'quvchi";

  return (
    <div className="min-h-screen">
      <Spotlight />
      {/* ---------- Yon panel (desktop) ---------- */}
      <aside className="glass fixed inset-y-3 left-3 z-30 hidden w-[248px] flex-col rounded-[28px] p-4 lg:flex">
        <div className="px-2 pb-5 pt-2">
          <Logo href={home} />
        </div>
        <ExamSwitch exam={exam} onSwitch={switchTo} />
        <div className="eyebrow mb-2 mt-7 px-3 text-ink-500">{exam === "sat" ? "Digital SAT" : "IELTS Academic"}</div>
        <nav className="flex flex-col gap-1">
          {nav.map((n) => {
            const on = active(n);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[14px] font-medium transition",
                  on ? "bg-ink-900/[0.12] text-ink-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]" : "text-ink-600 hover:bg-ink-900/[0.06] hover:text-ink-900",
                )}
              >
                {on && <span className="absolute -left-4 h-5 w-1 rounded-r-full bg-amber-500" />}
                <n.icon className={cn("h-[18px] w-[18px]", on ? "text-amber-600" : "text-ink-500 group-hover:text-ink-800")} />
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3">
          <Link
            href="/tutor"
            className={cn(
              "relative block overflow-hidden rounded-3xl border border-ink-900/10 p-4 transition hover:border-ink-900/25",
              path.startsWith("/tutor") && "border-amber-500/50",
            )}
          >
            <span className="orb -right-6 -top-8 h-24 w-24 bg-brand-500/70" />
            <span className="orb -bottom-10 left-2 h-20 w-20 bg-red-500/50" />
            <span className="relative flex items-center gap-2 text-sm font-semibold">
              <MessageSquareText className="h-4 w-4" /> AI Ustoz
            </span>
            <span className="relative mt-1 block text-xs leading-relaxed text-ink-600">Istalgan savolni o&apos;zbek tilida so&apos;rang</span>
          </Link>
          <Link href="/profile" className={cn("flex items-center gap-3 rounded-2xl px-2 py-1.5 transition hover:bg-ink-900/[0.06]", path.startsWith("/profile") && "bg-ink-900/[0.1]")}>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-ink-900/15 text-sm font-semibold uppercase">{name[0]}</div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-sm font-medium">{name}</div>
              <div className="text-xs text-ink-500">Profil va sozlamalar</div>
            </div>
          </Link>
        </div>
      </aside>

      {/* ---------- Yuqori panel (mobil) ---------- */}
      <header className="sticky top-0 z-30 px-3 pt-3 lg:hidden">
        <div className="glass flex h-14 items-center justify-between rounded-full pl-4 pr-2">
          <Logo href={home} />
          <ExamSwitch exam={exam} onSwitch={switchTo} />
        </div>
      </header>

      <main className="pb-28 lg:pb-10 lg:pl-[272px]">{children}</main>

      {/* ---------- Pastki navigatsiya (mobil) ---------- */}
      <nav className="fixed inset-x-3 bottom-3 z-30 lg:hidden">
        <div className="glass flex justify-between rounded-full p-1.5">
          {mobileNav.map((n) => (
            <Link key={n.href} href={n.href} aria-label={n.label} className={cn("grid h-10 flex-1 place-items-center rounded-full transition", active(n) ? "bg-ink-900 text-white" : "text-ink-500")}>
              <n.icon className="h-5 w-5" />
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

export function PageHeader({
  eyebrow, title, desc, children, image, imageAlt = "",
}: {
  eyebrow?: string;
  title: string;
  desc?: string;
  children?: React.ReactNode;
  /** Sarlavha yonidagi foto (public/images/...) */
  image?: string;
  imageAlt?: string;
}) {
  return (
    <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <div className="eyebrow mb-3 flex items-center gap-2 text-ink-500">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            {eyebrow}
          </div>
        )}
        <h1 className="h-section">{title}</h1>
        {desc && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-600">{desc}</p>}
      </div>
      {children}
      {image && (
        <div className="relative hidden h-36 w-64 shrink-0 rotate-2 overflow-hidden rounded-[24px] border border-ink-900/15 shadow-xl transition duration-500 hover:rotate-0 lg:block">
          <Image src={image} alt={imageAlt} fill sizes="256px" className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-black/45 to-transparent" />
        </div>
      )}
    </div>
  );
}

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10", className)}>{children}</div>;
}
