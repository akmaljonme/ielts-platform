"use client";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Flame, Target } from "lucide-react";
import { AREA_HREF, useDailyAdvice, type DailyPayload } from "./useDailyAdvice";
import { useStore } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Container } from "../AppShell";
import type { PlanTask } from "./blocks";
import { BoardMaterials, BoardTop } from "./StudentBoard";
import { CustomList } from "../CustomList";
import { TeacherNotes } from "../TeacherNotes";

export interface SimpleItem {
  href: string;
  label: string;
  /** Ball yoki null (hali natija yo'q) */
  value: string | null;
  /** Ball ostidagi bir qatorli izoh */
  hint: string;
  /** Blok rangi: fon va matn klasslari, masalan "bg-brand-500 text-white" */
  block: string;
  /** Bo'lim rasmi (ixtiyoriy) */
  image?: string;
}

/**
 * Kabinet bosh sahifasi — bosh sahifadagi plakat uslubida: yirik raqamlar va
 * rang bloklari. Uch qism: daraja va maqsad, bugungi vazifalar, bo'limlar.
 * Har bir blokda u nimani bildirishi oddiy so'zlar bilan yozilgan.
 */
export function SimpleDash({
  exam, name, score, scoreHelp, target, gap, progress, daysLeft, items, itemsHelp, tasks: baseTasks, now, streakDays, coach,
}: {
  exam: "ielts" | "sat";
  name: string;
  score: string | null;
  /** Ball nimani bildirishi (1–2 gap) */
  scoreHelp: string;
  target: string;
  /** "Yana 1.0 band kerak" yoki "Maqsadga yetdingiz"; ball yo'q bo'lsa null */
  gap: string | null;
  /** Maqsadgacha yo'l: 0..1 */
  progress: number;
  daysLeft: number | null;
  items: SimpleItem[];
  itemsHelp: string;
  tasks: PlanTask[];
  now: number;
  /** Ketma-ket necha kun mashq qilgani */
  streakDays: number;
  /** Kunlik AI maslahat uchun ma'lumot; natija yo'q bo'lsa null */
  coach: DailyPayload | null;
}) {
  const today = now ? new Date(now).toDateString() : "";
  const [state, setState] = useStore<{ date: string; done: string[] }>(`plan:${exam}`, { date: "", done: [] });
  const { advice, loading: coaching } = useDailyAdvice(coach, today);
  // AI bugungi rejani bergan bo'lsa, vazifalar shu rejadan olinadi
  const tasks: PlanTask[] = advice?.steps.length === 3 ? advice.steps.map((st, i) => ({ id: `ai-${i}`, title: st.title, sub: st.detail, href: AREA_HREF[st.area] ?? "/dashboard" })) : baseTasks;
  const manual = state.date === today ? state.done : [];
  const isDone = (t: PlanTask) => !!t.auto || manual.includes(t.id);
  const toggle = (id: string) => setState({ date: today, done: manual.includes(id) ? manual.filter((x) => x !== id) : [...manual, id] });
  const count = tasks.filter(isDone).length;
  const next = tasks.find((t) => !isDone(t));
  const pct = Math.round(Math.min(Math.max(progress, 0), 1) * 100);

  const ring = 2 * Math.PI * 52;
  const DAYS = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];
  const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
  const d = now ? new Date(now) : null;
  const dateLabel = d ? `${DAYS[d.getDay()]}, ${d.getDate()}-${MONTHS[d.getMonth()]}` : "";

  return (
    <Container className="max-w-7xl">
      <div className="stagger">
        {/* ---------- Sarlavha ---------- */}
        <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pb-6 pt-2">
          <div>
            {dateLabel && <div className="eyebrow text-ink-500">{dateLabel}</div>}
            <h1 className="mt-2 text-4xl sm:text-5xl">{name ? <>Salom, <span className="text-crystal">{name}</span></> : "Salom!"}</h1>
            <p className="mt-2 text-[15px] text-ink-600">{next ? "Bugungi rejangiz tayyor — birinchi vazifadan boshlang." : "Bugungi vazifalar bajarildi. Barakalla!"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="glass-badge py-2 text-sm" title="Har kuni kamida bitta mashq yechsangiz, hisob o'sadi">
              <Flame className="h-4 w-4 text-amber-600" aria-hidden /> {streakDays > 0 ? `${streakDays} kun ketma-ket` : "Bugun boshlang"}
            </span>
            <Link href="/profile" className="glass-badge py-2 text-sm transition-colors hover:text-brand-600">
              <Target className="h-4 w-4 text-brand-600" aria-hidden /> Maqsad {target}
            </Link>
          </div>
        </header>

        <BoardTop exam={exam} />
        <TeacherNotes exam={exam} className="mb-3" />

        {/* ---------- Bugungi reja + daraja ---------- */}
        <section className="grid gap-4 lg:grid-cols-12">
          <div data-tour="plan" className="glass-3 p-5 sm:p-7 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="eyebrow text-ink-500">Bugungi reja</div>
                <h2 className="mt-1 text-3xl">
                  {count === tasks.length ? "Hammasi bajarildi" : `${tasks.length - count} ta vazifa qoldi`}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2 w-32 overflow-hidden rounded-full bg-ink-200">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(count / Math.max(tasks.length, 1)) * 100}%`, backgroundImage: "var(--btn-grad)" }} />
                </div>
                <span className="num text-lg">{count}/{tasks.length}</span>
              </div>
            </div>

            {(advice || coaching) && (
              <div className="mt-5 rounded-[22px] bg-ink-900 p-4 sm:p-5">
                <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/brand/icons/ai-tutor.webp" alt="" className="h-8 w-8 object-contain" />
                  </span>
                  AI ustoz maslahati
                </div>
                {advice ? (
                  <>
                    <div className="mt-2 text-lg font-bold leading-snug">{advice.headline}</div>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/80">{advice.why}</p>
                    {advice.tip && <p className="mt-3 rounded-xl bg-white/10 px-3.5 py-2.5 text-sm leading-relaxed"><b>Usul:</b> {advice.tip}</p>}
                  </>
                ) : (
                  <p className="mt-2 text-sm text-white/75">Natijalaringiz ko&apos;rib chiqilmoqda…</p>
                )}
              </div>
            )}

            <ol className="mt-5 space-y-2.5">
              {tasks.map((t, i) => {
                const done = isDone(t);
                const active = t === next;
                return (
                  <li key={t.id} className={cn("flex flex-wrap items-center gap-4 rounded-[20px] p-4 transition-colors", active ? "bg-white shadow-md" : "bg-ink-100", done && "opacity-70")}>
                    <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold", done ? "bg-brand-500 text-white" : active ? "bg-ink-900" : "bg-white text-ink-500")}>
                      {done ? <Check className="h-5 w-5" strokeWidth={3} /> : `0${i + 1}`}
                    </span>
                    <Link href={t.href} className="min-w-0 flex-1">
                      <div className={cn("font-bold leading-snug", done && "line-through")}>{t.title}</div>
                      <div className="mt-0.5 text-sm leading-snug text-ink-600">{t.sub}</div>
                    </Link>
                    <div className="flex items-center gap-2">
                      {!t.auto && (
                        <button type="button" onClick={() => toggle(t.id)} className="btn-ghost btn-sm">
                          {done ? "Qaytarish" : "Bajardim"}
                        </button>
                      )}
                      {!done && (
                        <Link href={t.href} className={cn(active ? "btn-primary" : "btn-secondary", "btn-sm")}>
                          {active ? "Boshlash" : "Ochish"} <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Daraja */}
          <div className="grid gap-4 lg:col-span-4">
            <Link href="/progress" data-tour="level" className="card group flex flex-col p-5 sm:p-6">
              <div className="flex items-start justify-between">
                <div className="eyebrow text-ink-500">Hozirgi darajangiz</div>
                <ArrowUpRight className="h-5 w-5 text-ink-400 transition-transform group-hover:rotate-45 group-hover:text-brand-600" />
              </div>
              <div className="mt-4 flex items-center gap-5">
                <div className="relative grid h-32 w-32 shrink-0 place-items-center">
                  <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
                    <circle cx="60" cy="60" r="52" fill="none" strokeWidth="9" style={{ stroke: "var(--color-ink-200)" }} />
                    <circle cx="60" cy="60" r="52" fill="none" strokeWidth="9" strokeLinecap="round" strokeDasharray={ring} strokeDashoffset={ring * (1 - pct / 100)} style={{ stroke: "var(--accent)", transition: "stroke-dashoffset 0.9s ease" }} />
                  </svg>
                  <div className="text-center">
                    <div className="num text-4xl">{score ?? "—"}</div>
                    <div className="text-[11px] font-semibold text-ink-500">{pct}% maqsad</div>
                  </div>
                </div>
                <div className="min-w-0 text-sm leading-relaxed">
                  <div className="font-bold">{gap ?? "Ball hali yo'q"}</div>
                  <p className="mt-1 text-ink-600">{scoreHelp}</p>
                </div>
              </div>
            </Link>

            <Link href="/profile" className="card group flex items-center gap-4 p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-500 text-white"><CalendarDays className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <div className="eyebrow text-ink-500">Imtihongacha</div>
                {daysLeft !== null && daysLeft >= 0 ? (
                  <div className="mt-0.5 flex items-baseline gap-1.5"><span className="num text-3xl">{daysLeft}</span><span className="font-semibold text-ink-600">kun</span></div>
                ) : (
                  <div className="mt-0.5 text-sm font-semibold text-ink-600">Sanani kiriting — qolgan kunlar sanaladi</div>
                )}
              </div>
              <ArrowUpRight className="h-5 w-5 text-ink-400 transition-transform group-hover:rotate-45 group-hover:text-brand-600" />
            </Link>

            {exam === "ielts" && (
              <Link href="/mocks" className="card group flex items-center gap-4 p-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/icons/mock.webp" alt="" className="h-14 w-14 shrink-0 object-contain transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
                <div className="min-w-0 flex-1">
                  <div className="font-bold">Mock testlar</div>
                  <div className="text-sm text-ink-600">To&apos;liq imtihon — birga yoki alohida</div>
                </div>
                <ArrowRight className="h-5 w-5 text-ink-400 transition-transform group-hover:translate-x-1 group-hover:text-brand-600" />
              </Link>
            )}
          </div>
        </section>

        {exam === "sat" && <CustomList kind="sat-mock" className="mt-12" title="To'liq mock imtihonlar" hint="Ustozlaringiz yig'gan to'liq imtihonlar: barcha bo'limlar va umumiy ball." />}

        {/* ---------- Bo'limlar ---------- */}
        <section className="mt-12" data-tour="skills">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="eyebrow text-ink-500">Bo&apos;limlar</div>
              <h2 className="mt-1 text-3xl sm:text-4xl">Har bir ko&apos;nikma</h2>
            </div>
            <p className="max-w-sm text-sm leading-snug text-ink-600">{itemsHelp}</p>
          </div>

          <div className={cn("mt-5 grid grid-cols-2 gap-3 sm:gap-4", items.length === 3 ? "lg:grid-cols-3" : "xl:grid-cols-4")}>
            {items.map((it) => (
              <Link key={it.href} href={it.href} className={cn("glass-hover group flex min-h-[210px] flex-col rounded-[26px] p-5 sm:p-6", it.block)}>
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xl font-bold sm:text-2xl [overflow-wrap:anywhere]">{it.label}</div>
                  {it.image ? (
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl p-1 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 sm:h-16 sm:w-16" style={{ backgroundColor: "rgba(255, 255, 255,0.9)" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={it.image} alt="" loading="lazy" className="h-full w-full object-contain" />
                    </span>
                  ) : (
                    <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:rotate-45" />
                  )}
                </div>
                <div className="num mt-auto pt-6 text-5xl sm:text-6xl">{it.value ?? "—"}</div>
                <div className="mt-2 text-xs font-medium leading-snug opacity-80 sm:text-[13px]">{it.hint}</div>
              </Link>
            ))}
          </div>

          <Link href="/progress" className="btn-secondary mt-6">
            O&apos;sish grafigi va batafsil tahlil <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <BoardMaterials exam={exam} />
      </div>
    </Container>
  );
}
