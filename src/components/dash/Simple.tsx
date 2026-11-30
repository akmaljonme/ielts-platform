"use client";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Sparkles } from "lucide-react";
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

  return (
    <Container>
      <div className="stagger">
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 pb-6 pt-2">
          <h1 className="text-4xl sm:text-6xl">{name ? `Salom, ${name}!` : "Salom!"}{"\u00a0"}<span aria-hidden>👋</span></h1>
          <div className="flex flex-col items-start gap-3 pb-2 sm:items-end">
            <span className={cn("chip py-1.5 pl-2.5 pr-3.5 text-sm", streakDays > 0 ? "bg-red-500 text-ink-900" : "bg-white text-ink-600")} title="Har kuni kamida bitta mashq yechsangiz, hisob o'sadi">
              <span aria-hidden>🔥</span> {streakDays > 0 ? `${streakDays} kun ketma-ket` : "Bugun boshlang"}
            </span>
          </div>
        </header>

        <BoardTop exam={exam} />
        <TeacherNotes exam={exam} className="mb-3" />

        {/* ---------- Bugungi vazifalar ---------- */}
        <section className="mt-2">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-4xl sm:text-5xl">
              Bugun <span className="text-ink-400">{count}/{tasks.length}</span>
            </h2>
            <p className="max-w-sm pb-1 text-sm font-semibold leading-snug text-ink-600">
              Har kuni uchta qisqa vazifa. Tartib bilan bajaring, tugatgach &quot;Bajardim&quot; ni bosing.
            </p>
          </div>

          {(advice || coaching) && (
            <div className="mt-5 rounded-[28px] bg-ink-900 p-5 text-white sm:p-6">
              <div className="flex items-center gap-2 text-sm font-extrabold text-amber-400">
                <Sparkles className="h-4 w-4" /> AI ustoz maslahati
              </div>
              {advice ? (
                <>
                  <div className="mt-2 text-xl font-extrabold leading-snug sm:text-2xl">{advice.headline}</div>
                  <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-white/75">{advice.why}</p>
                  {advice.tip && <p className="mt-3 max-w-3xl rounded-2xl bg-white/10 px-4 py-3 text-sm leading-relaxed"><b>Usul:</b> {advice.tip}</p>}
                </>
              ) : (
                <p className="mt-2 text-sm text-white/70">Natijalaringiz ko&apos;rib chiqilmoqda…</p>
              )}
            </div>
          )}

          <ol className="mt-5 grid gap-3 md:grid-cols-3">
            {tasks.map((t, i) => {
              const done = isDone(t);
              const active = t === next;
              return (
                <li
                  key={t.id}
                  className={cn(
                    "flex min-h-[250px] flex-col rounded-[28px] p-6",
                    done ? "bg-emerald-400 text-ink-900" : active ? "bg-red-500 text-ink-900" : "bg-white",
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className={cn("num text-7xl", !done && !active && "text-ink-300")}>0{i + 1}</div>
                    {done && (
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-900 text-white">
                        <Check className="h-5 w-5" strokeWidth={3} />
                      </span>
                    )}
                  </div>
                  <Link href={t.href} className="mt-5 block flex-1">
                    <div className={cn("text-xl font-bold leading-tight", done && "line-through")}>{t.title}</div>
                    <div className={cn("mt-2 text-sm font-medium leading-snug", done || active ? "text-ink-900/75" : "text-ink-600")}>{t.sub}</div>
                  </Link>
                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                    {!done && (
                      <Link href={t.href} className={active ? "btn bg-ink-900 text-white hover:bg-white hover:text-ink-900" : "btn-secondary"}>
                        {active ? "Boshlash" : "Ochish"} <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                    {!t.auto && (
                      <button type="button" onClick={() => toggle(t.id)} className="text-sm font-bold underline-offset-4 hover:underline">
                        {done ? "Qaytarish" : "Bajardim"}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* ---------- Daraja · maqsad · sana ---------- */}
        <section className="mt-14">
          <h2 className="mb-5 text-4xl sm:text-5xl">Darajangiz</h2>
          <div className="grid gap-3 lg:grid-cols-12">
          <div className="flex min-h-[230px] flex-col justify-between rounded-[28px] bg-amber-500 p-6 text-ink-900 sm:p-8 lg:col-span-7">
            <div className="eyebrow">Hozirgi darajangiz</div>
            <div className="num py-2 text-[6rem] sm:text-[8rem]">{score ?? "—"}</div>
            <p className="max-w-md text-[15px] font-semibold leading-snug">{scoreHelp}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <Link href="/profile" className="group flex flex-col justify-between rounded-[28px] bg-brand-500 p-6 text-white sm:p-7">
              <div className="flex items-start justify-between">
                <div className="eyebrow">Maqsadingiz</div>
                <ArrowUpRight className="h-5 w-5 transition-transform group-hover:rotate-45" />
              </div>
              <div className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                <div className="num text-6xl sm:text-7xl 2xl:text-8xl">{target}</div>
                <div className="min-w-0 pb-1 text-sm font-bold leading-snug sm:text-right">{gap ?? "Birinchi testdan so'ng hisoblanadi"}</div>
              </div>
              <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/25">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: "#ffffff" }} />
              </div>
            </Link>

            <Link href="/profile" className="group flex flex-col justify-between rounded-[28px] bg-ink-900 p-6 text-white sm:p-7">
              <div className="flex items-start justify-between">
                <div className="eyebrow text-amber-400">Imtihongacha</div>
                <ArrowUpRight className="h-5 w-5 transition-transform group-hover:rotate-45" />
              </div>
              {daysLeft !== null && daysLeft >= 0 ? (
                <div className="mt-4 flex items-end gap-3">
                  <div className="num text-7xl sm:text-8xl">{daysLeft}</div>
                  <div className="display pb-1 text-3xl">kun</div>
                </div>
              ) : (
                <div className="mt-4">
                  <div className="display text-4xl">Sana yo&apos;q</div>
                  <div className="mt-2 text-sm font-semibold text-white/70">Imtihon kunini kiriting — qolgan kunlar sanaladi.</div>
                </div>
              )}
            </Link>
          </div>
        </div>
        </section>

        {exam === "ielts" && (
          <Link href="/mocks" className="group mt-3 flex flex-wrap items-center justify-between gap-4 rounded-[28px] bg-white p-6 sm:p-7">
            <div>
              <div className="display text-2xl sm:text-3xl">Mock testlar</div>
              <div className="mt-1 text-sm font-semibold text-ink-600">To&apos;liq imtihonlar: Listening, Reading, Writing va Speaking — birga yoki alohida.</div>
            </div>
            <span className="btn-secondary">Ochish <ArrowRight className="h-4 w-4" /></span>
          </Link>
        )}
        {exam === "sat" && <CustomList kind="sat-mock" className="mt-14" title="To'liq mock imtihonlar" hint="Ustozlaringiz yig'gan to'liq imtihonlar: barcha bo'limlar va umumiy ball." />}

        {/* ---------- Bo'limlar ---------- */}
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-4xl sm:text-5xl">Bo&apos;limlar</h2>
            <p className="max-w-sm pb-1 text-sm font-semibold leading-snug text-ink-600">{itemsHelp}</p>
          </div>

          <div className={cn("mt-5 grid grid-cols-2 gap-3", items.length === 3 ? "lg:grid-cols-3" : "xl:grid-cols-4")}>
            {items.map((it) => (
              <Link key={it.href} href={it.href} className={cn("group flex min-h-[230px] flex-col rounded-[28px] p-5 sm:p-6", it.block)}>
                <div className="flex items-start justify-between gap-2">
                  <div className="display text-2xl sm:text-3xl [overflow-wrap:anywhere]">{it.label}</div>
                  <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:rotate-45" />
                </div>
                <div className="mt-auto flex items-end justify-between gap-2 pt-6">
                  <div className="num min-w-0 text-5xl sm:text-7xl">{it.value ?? "—"}</div>
                  {it.image && (
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl p-1.5 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 sm:h-20 sm:w-20 sm:rounded-3xl sm:p-2" style={{ backgroundColor: "#ffffff" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={it.image} alt="" loading="lazy" className="h-full w-full object-contain" />
                    </span>
                  )}
                </div>
                <div className="mt-3 text-xs font-semibold leading-snug opacity-80 sm:text-[13px]">{it.hint}</div>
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
