"use client";
import { isComingSoon } from "@/lib/skill-access";
import { SnowToggle } from "@/components/SnowToggle";
import { Fragment, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, X } from "lucide-react";

/** Pastki qatordagi qisqa nomlar */
const SHORT: Record<string, string> = { "/dashboard": "Bosh sahifa", "/mocks": "Mock", "/videos": "Video", "/tutor": "AI Ustoz" };
import { NAV } from "./skills";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { useProfile } from "@/lib/storage";
import { useUser } from "@/lib/account";
import { ThemeToggle } from "./ThemeToggle";
import { Snowfall } from "@/components/Snowfall";
import { PlayerBar } from "./PlayerBar";

export type Exam = "ielts";

const noopExam = () => {};

/** Sayt faqat IELTS uchun ixtisoslashgan: imtihon tanlovi yo'q. */
export function useExam(): [Exam, (e: Exam) => void] {
  return ["ielts", noopExam];
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [profile] = useProfile();
  const user = useUser();
  const pro = NAV.find((item) => item.href === "/pro");
  const all = pro ? [pro, ...NAV.filter((item) => item !== pro)] : NAV;
  const locked = (href: string) => isComingSoon(href.slice(1));
  const nav = all.filter((n) => n.href !== "/tutor" && n !== pro);
  const active = (n: { href: string; exact?: boolean }) => (n.exact ? path === n.href : path === n.href || path.startsWith(n.href + "/"));
  const home = "/dashboard";
  const name = profile.name.trim() || "O'quvchi";
  const onTutor = path.startsWith("/tutor");
  const [menu, setMenu] = useState(false);
  // Sayt sozlamalarida boshqa asosiy rang tanlangan bo'lsa, menyu belgilari ham shu rangda bo'ladi
  // Uzun menyu zichroq chiziladi — past ekranda ham hamma bo'lim surmasdan sig'adi
  const dense = nav.length >= 12;
  // Telefonning pastki qatorida turadigan asosiy bo'limlar
  const quick = ["/dashboard", "/mocks", "/videos", "/tutor"].flatMap((h) => all.filter((n) => n.href === h));

  return (
    <div data-section={path.split("/")[1]} data-exam="ielts" className={cn("min-h-screen bg-ink-100", path === "/dashboard" && "landing", path === "/planner" && "planner-shell")}>
      <Snowfall />
      {/* ---------- Yon panel (kompyuter): siyoh blok ---------- */}
      {/* O'lchamlar `em`da: shrift ekran balandligiga bog'langan, shuning uchun menyu past ekranda
          kichrayadi va surilmasdan to'liq sig'adi. */}
      <aside className={cn("glass-panel glass-panel-sheen fixed inset-y-3 left-3 z-30 hidden w-64 flex-col rounded-[30px] p-4 text-ink-900 lg:flex", nav.length > 14 ? "text-[clamp(9px,1.55vh,15px)]" : dense ? "text-[clamp(9.5px,1.7vh,16px)]" : "text-[clamp(10px,1.85vh,16px)]")}>
        <div className="side-head flex shrink-0 items-center justify-between gap-1.5 pb-[1.2em] pl-1 pt-[0.2em]">
          <Logo href={home} />
          <SnowToggle />
          <ThemeToggle onDark />
        </div>
        <nav className={cn("skill-nav flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-width:thin]", dense ? "mt-[0.6em] gap-0" : "mt-[0.9em] gap-[0.1em]")}>
          {nav.map((n, i) => {
            const on = active(n);
            return (
              <Fragment key={n.href}>
                {n.group && n.group !== nav[i - 1]?.group && <div className={cn("shrink-0 px-[0.9em] text-[0.72em] font-semibold uppercase tracking-[0.14em] text-ink-400", dense ? "pb-[0.2em] pt-[0.7em]" : "pb-[0.4em] pt-[1em]")}>{n.group}</div>}
                {!n.group && nav[i - 1]?.group && <div className="mx-[0.9em] my-[0.6em] shrink-0 border-t border-ink-200" />}
                {locked(n.href) ? (
                  <div aria-disabled="true" className="flex items-center gap-[0.9em] px-[0.32em] font-bold text-white">
                    <span className="nav-box grid place-items-center"><n.icon className="h-[1.3em] w-[1.3em]" /></span>
                    <span>{n.label}</span>
                    <small className="ml-auto rounded-full bg-black/25 px-2 py-1 text-[0.8em]">Tez orada</small>
                  </div>
                ) : <Link
                  href={n.href}
                  data-tour={`nav:${n.href}`}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-[0.9em] rounded-[1.2em] pr-[1em] text-[1em] font-bold transition-colors", dense ? "p-[0.32em]" : "p-[0.42em]",
                    on ? "bg-white text-ink-900 shadow-md" : "text-ink-600 hover:bg-white/60 hover:text-ink-900",
                  )}
                >
                  <span className={cn("nav-box grid shrink-0 place-items-center rounded-[0.8em]", dense ? "h-[2.4em] w-[2.4em]" : "h-[2.6em] w-[2.6em]", on ? "bg-brand-600 text-white" : "nav-ico text-ink-600")}>
                    <n.icon className="h-[1.3em] w-[1.3em]" strokeWidth={2.4} />
                  </span>
                  <span className="nav-label">{n.label}</span>
                </Link>}
              </Fragment>
            );
          })}
        </nav>

        <div className="mt-[0.8em] flex shrink-0 flex-col gap-[0.5em]">
          {pro && (
            <Link href={pro.href} data-tour="nav:/pro" aria-current={active(pro) ? "page" : undefined}
              className="flex min-h-10 items-center gap-[0.8em] rounded-[1.4em] bg-gradient-to-r from-amber-200 to-orange-200 px-[1em] py-[0.6em] font-bold text-amber-950 shadow-sm hover:brightness-105 aria-current:ring-2 aria-current:ring-amber-500">
              <pro.icon className="h-[1.4em] w-[1.4em]" aria-hidden />
              {pro.label}
            </Link>
          )}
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
          <SnowToggle />
          <ThemeToggle onDark />
          <Link href={user === null ? "/login" : "/profile"} aria-label={user === null ? "Kirish" : "Profil"} className="grid h-9 w-9 place-items-center rounded-full text-sm font-bold uppercase" style={{ background: "#b5834a", color: "#ffffff" }}>
            {name[0]}
          </Link>
        </div>
      </header>

      <main className="pb-24 lg:pb-6 lg:pl-[280px]">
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
            {all.map((n) => locked(n.href) ? (
              <div key={n.href} aria-disabled="true" className="flex items-center gap-2 rounded-2xl bg-ink-900/5 p-3 text-sm font-bold">
                <n.icon size={18} /><span>{n.label}<small className="block font-medium">Tez orada</small></span>
              </div>
            ) : (
              <Link key={n.href} href={n.href} onClick={() => setMenu(false)} className={cn("flex items-center gap-3 rounded-2xl p-3 text-sm font-bold", active(n) ? "bg-white text-ink-900 shadow-md" : "bg-white/55")}>
                <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", active(n) ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-600")}>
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
