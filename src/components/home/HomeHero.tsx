"use client";
import { cn } from "@/lib/utils";
import { Mascot } from "@/components/dash/Mascot";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * Kabinet bosh sahifasining salomlashuvi: yirik pufak harfli "GOOD morning", maskot so'z ustida yotib salom beradi.
 * `away` — sahifa surilgan: maskot bu yerdan ketadi (pastdagi zinaga yoki yo'lga o'tadi).
 * `awayClass` — qaysi ekranlarda ketishi (masalan, faqat kompyuterda: "lg:translate-y-3 lg:scale-75 lg:opacity-0").
 */
export function HomeHero({ now, name, note, away, awayClass = "translate-y-3 scale-75 opacity-0" }: { now: number; name: string; note: string; away: boolean; awayClass?: string }) {
  const date = now ? new Date(now) : null;
  const hour = date?.getHours() ?? 9;
  const part = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  return (
    <header className="relative pb-3 pt-[clamp(48px,6vw,84px)]">
      <h1 className="flex flex-wrap items-end gap-x-[clamp(10px,1.6vw,26px)] gap-y-1" aria-label={`Good ${part}`}>
        <span className="hero-word text-[clamp(84px,13.5vw,196px)]">GOOD</span>
        <span className="relative mb-[0.5vw]">
          <span className={cn("pointer-events-none absolute bottom-[50%] left-[14%] block transition-all duration-300 max-sm:bottom-[-12%] max-sm:left-[104%]", away && awayClass)}>
            <span className="absolute bottom-[34%] left-[92%] block max-sm:hidden"><span className="speech speech-left block w-max max-w-[200px]">{name ? `Salom, ${name}!` : "Salom!"}</span></span>
            <span className="mascot-wobble block"><Mascot pose="lie" className="h-[clamp(92px,10.5vw,150px)] w-[clamp(92px,10.5vw,150px)]" /></span>
          </span>
          <span className="hero-word block text-[clamp(44px,6.6vw,96px)]">{part}</span>
        </span>
      </h1>
      <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t-2 border-ink-900/80 pt-3">
        {date && <div className="text-2xl font-bold sm:text-3xl">{MONTHS[date.getMonth()]} {date.getDate()}, <span className="text-ink-500">{DAYS[date.getDay()]}</span></div>}
        <p className="text-[15px] text-ink-600">{note}</p>
      </div>
    </header>
  );
}
