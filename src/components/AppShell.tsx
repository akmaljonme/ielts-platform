"use client";
import { Fragment, useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, X } from "lucide-react";

/** Pastki qatordagi qisqa nomlar */
const SHORT: Record<string, string> = { "/dashboard": "Bosh sahifa", "/sat": "Bosh sahifa", "/mocks": "Mock", "/sat/mock": "Mock", "/videos": "Video", "/tutor": "AI Ustoz" };
import { NAV, SAT_NAV } from "./skills";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { useProfile, useStore } from "@/lib/storage";
import { useUser } from "@/lib/account";
import { ThemeToggle } from "./ThemeToggle";
import { Snowfall } from "@/components/Snowfall";
import { PlayerBar } from "./PlayerBar";
import { useSite } from "@/lib/site.client";

export type Exam = "ielts" | "sat";

const SHARED = ["/videos", "/pro", "/vocab", "/tutor", "/progress", "/mistakes", "/profile", "/playlist", "/shadowing"];

/** Hozirgi imtihon: /sat ostida — SAT; umumiy sahifalarda — oxirgi tanlangani. */
export function useExam(): [Exam, (e: Exam) => void] {
  const path = usePathname();
  const [stored, setStored] = useStore<Exam>("exam", "ielts");
  const shared = SHARED.some((p) => path.startsWith(p));
  const fromPath: Exam | null = shared ? null : path.startsWith("/sat") ? "sat" : "ielts";
  // Imtihonga xos sahifaga kirilganda tanlov eslab qolinadi (umumiy sahifalar shunga qaraydi).
  // Faqat sahifa almashganda yoziladi: aks holda IELTS va SAT ikki vkladkada ochiq tursa,
  // ular bir-birini to'xtovsiz qayta yozib, saqlashni to'xtatib qo'yardi.
  // Bitta sahifada ko'pi bilan ikki marta: birinchisi — kirganda, ikkinchisi — hisobdagi (bulutdan kelgan) eski
  // tanlov uni bosib ketsa. Aks holda IELTS sahifasini yangilagach umumiy bo'limlar SAT menyusida ochilardi.
  const seen = useRef<{ path: string; n: number } | null>(null);
  useEffect(() => {
    if (seen.current?.path !== path) seen.current = { path, n: 0 };
    if (!fromPath || fromPath === stored || seen.current.n >= 2) return;
    seen.current.n++;
    setStored(fromPath);
  }, [path, fromPath, stored, setStored]);
  return [fromPath ?? stored, setStored];
}

/** IELTS / SAT almashtirgich. Havola bo'lgani uchun sahifa oldindan yuklanadi va bosilganda darhol belgilanadi. */
function ExamSwitch({ exam, onSwitch, dark }: { exam: Exam; onSwitch: (e: Exam) => void; dark?: boolean }) {
  const [pending, setPending] = useState<Exam | null>(null);
  const shown = pending && pending !== exam ? pending : exam;
  return (
    <div data-tour="exam" className={cn("grid grid-cols-2 rounded-full p-1 text-xs font-bold", dark ? "bg-white/10" : "bg-white/60")}>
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
            shown === e ? "track-chip" : dark ? "text-white/60 hover:text-white" : "text-ink-500 hover:text-ink-900",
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
  const [menu, setMenu] = useState(false);
  // Sayt sozlamalarida boshqa asosiy rang tanlangan bo'lsa, menyu belgilari ham shu rangda bo'ladi
  const tint = useSite().accent ? "var(--color-brand-600)" : null;
  // Uzun menyu (SAT) zichroq chiziladi — past ekranda ham hamma bo'lim surmasdan sig'adi
  const dense = nav.length >= 12;
  // Telefonning pastki qatorida turadigan asosiy bo'limlar
  const quick = (exam === "sat" ? ["/sat", "/sat/mock", "/videos", "/tutor"] : ["/dashboard", "/mocks", "/videos", "/tutor"]).flatMap((h) => all.filter((n) => n.href === h));

  return (
    <div data-exam={exam} className="min-h-screen bg-ink-100">
      <Snowfall />
      {/* ---------- Yon panel (kompyuter): siyoh blok ---------- */}
      {/* O'lchamlar `em`da: shrift ekran balandligiga bog'langan, shuning uchun menyu past ekranda
          kichrayadi va surilmasdan to'liq sig'adi. */}
      <aside className={cn("glass-panel glass-panel-sheen fixed inset-y-3 left-3 z-30 hidden w-60 flex-col rounded-[30px] p-4 text-ink-900 lg:flex", nav.length > 14 ? "text-[clamp(8px,1.4vh,13px)]" : dense ? "text-[clamp(8.5px,1.56vh,14px)]" : "text-[clamp(9px,1.66vh,14px)]")}>
        <div className="flex shrink-0 items-center justify-between pb-[1.2em] pl-2 pt-[0.2em]">
          <Logo href={home} />
          <ThemeToggle onDark />
        </div>
        <div className="shrink-0">
          <ExamSwitch exam={exam} onSwitch={switchTo} />
        </div>
        <nav className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-width:thin]", dense ? "mt-[0.6em] gap-0" : "mt-[0.9em] gap-[0.1em]")}>
          {nav.map((n, i) => {
            const on = active(n);
            return (
              <Fragment key={n.href}>
                {n.group && n.group !== nav[i - 1]?.group && <div className={cn("shrink-0 px-[0.9em] text-[0.72em] font-semibold uppercase tracking-[0.14em] text-ink-400", dense ? "pb-[0.2em] pt-[0.7em]" : "pb-[0.4em] pt-[1em]")}>{n.group}</div>}
                {!n.group && nav[i - 1]?.group && <div className="mx-[0.9em] my-[0.6em] shrink-0 border-t border-ink-200" />}
                <Link
                  href={n.href}
                  data-tour={`nav:${n.href}`}
                  className={cn(
                    "flex shrink-0 items-center gap-[0.8em] rounded-[1.1em] pr-[1em] text-[1em] font-bold transition-colors", dense ? "p-[0.22em]" : "p-[0.35em]",
                    on ? "bg-white text-ink-900 shadow-md" : "text-ink-600 hover:bg-white/60 hover:text-ink-900",
                  )}
                >
                  <span className={cn("grid shrink-0 place-items-center rounded-[0.8em]", dense ? "h-[2em] w-[2em]" : "h-[2.2em] w-[2.2em]")} style={{ backgroundColor: tint ?? n.color, color: "#ffffff" }}>
                    <n.icon className="h-[1.2em] w-[1.2em]" strokeWidth={2.4} />
                  </span>
                  {n.label}
                </Link>
              </Fragment>
            );
          })}
        </nav>

        <div className="mt-[0.8em] flex shrink-0 flex-col gap-[0.5em]">
          <Link href="/tutor" data-tour="nav:/tutor" className={cn("flex items-center gap-[0.8em] rounded-[1.4em] p-[0.75em] transition-colors", onTutor ? "bg-white text-ink-900 shadow-md" : "bg-amber-500 text-ink-900")}>
            <span className="grid h-[2.5em] w-[2.5em] shrink-0 place-items-center overflow-hidden rounded-full bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/icons/ai-tutor.webp" alt="" className="h-[2.2em] w-[2.2em] object-contain" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-[1em] font-bold">AI Ustoz</span>
              <span className="block truncate text-[0.85em] font-medium opacity-70">Savolingizni so&apos;rang</span>
            </span>
          </Link>
          <Link href={user === null ? "/login" : "/profile"} className={cn("flex items-center gap-[0.8em] rounded-full p-[0.35em] pr-[1em] transition-colors hover:bg-white/60", path.startsWith("/profile") && "bg-white/70")}>
            <span className="grid h-[2.5em] w-[2.5em] shrink-0 place-items-center rounded-full bg-amber-500 text-[1em] font-bold uppercase text-white" style={{ background: "#b5834a", color: "#ffffff" }}>{name[0]}</span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[1em] font-semibold">{name}</span>
              <span className="block truncate text-[0.85em] text-ink-500">{user === null ? "Kirish" : (user?.email ?? "Profil")}</span>
            </span>
          </Link>
        </div>
      </aside>

      {/* ---------- Yuqori panel (telefon) ---------- */}
      <header className="glass-panel sticky top-2 z-30 mx-2 flex h-14 items-center justify-between rounded-full px-4 lg:hidden">
        <Logo href={home} />
        <div className="flex items-center gap-2">
          <ExamSwitch exam={exam} onSwitch={switchTo} />
          <ThemeToggle onDark />
          <Link href={user === null ? "/login" : "/profile"} aria-label={user === null ? "Kirish" : "Profil"} className="grid h-9 w-9 place-items-center rounded-full text-sm font-bold uppercase" style={{ background: "#b5834a", color: "#ffffff" }}>
            {name[0]}
          </Link>
        </div>
      </header>

      <main className="pb-24 lg:pb-6 lg:pl-[264px]">
        <PlayerBar />
        {children}
      </main>

      {/* ---------- Pastki navigatsiya (telefon): 4 ta asosiy bo'lim + to'liq menyu ---------- */}
      <nav className="glass-panel fixed inset-x-2 bottom-2 z-30 flex rounded-[26px] p-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] lg:hidden">
        {quick.map((n) => {
          const on = active(n) && !menu;
          return (
            <Link key={n.href} href={n.href} data-tour={`nav:${n.href}`} onClick={() => setMenu(false)} className={cn("flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 transition-colors", on ? "bg-brand-500 text-white" : "text-ink-500")}>
              <n.icon className="h-5 w-5" />
              <span className="max-w-full truncate px-0.5 text-[10px] font-bold leading-none">{SHORT[n.href] ?? n.label}</span>
            </Link>
          );
        })}
        <button data-tour="menu" onClick={() => setMenu(!menu)} aria-expanded={menu} className={cn("flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 transition-colors", menu ? "bg-brand-500 text-white" : "text-ink-500")}>
          {menu ? <X className="h-5 w-5" /> : <LayoutGrid className="h-5 w-5" />}
          <span className="text-[10px] font-bold leading-none">Menyu</span>
        </button>
      </nav>

      {/* To'liq menyu (telefon): hamma bo'limlar nomi bilan */}
      {menu && (
        <div className="fixed inset-0 z-20 overflow-y-auto px-4 pb-28 pt-[5rem] text-ink-900 lg:hidden" style={{ background: "color-mix(in srgb, var(--bg) 86%, transparent)", backdropFilter: "blur(30px) saturate(170%)", WebkitBackdropFilter: "blur(30px) saturate(170%)" }}>
          <div className="grid grid-cols-2 gap-2">
            {all.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setMenu(false)} className={cn("flex items-center gap-3 rounded-2xl p-3 text-sm font-bold", active(n) ? "bg-white text-ink-900 shadow-md" : "bg-white/55")}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: tint ?? n.color, color: "#ffffff" }}>
                  <n.icon className="h-[18px] w-[18px]" strokeWidth={2.4} />
                </span>
                <span className="min-w-0 leading-tight">{n.label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function PageHeader({ eyebrow, title, desc, children, image }: { eyebrow?: string; title: string; desc?: string; children?: React.ReactNode; image?: string }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 items-center gap-4 sm:gap-6">
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" aria-hidden width={112} height={112} className="page-art h-20 w-20 shrink-0 object-contain sm:h-28 sm:w-28" />
        )}
        <div className="min-w-0">
        {eyebrow && <div className="eyebrow track-eyebrow mb-2">{eyebrow}</div>}
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        {desc && <p className="mt-3 max-w-2xl text-[15px] font-medium leading-relaxed text-ink-600">{desc}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

export function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-8", className)}>{children}</div>;
}
