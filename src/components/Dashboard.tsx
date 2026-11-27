"use client";
import Link from "next/link";
import { ArrowRight, CalendarDays, Flame, Library, MessageSquareText, Target } from "lucide-react";
import { useAttempts, useSavedWords, useStore } from "@/lib/storage";
import { formatBand } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import { Container } from "./AppShell";
import { QUESTION_TYPE_LABELS, SKILLS } from "./skills";
import { useNow } from "./useNow";

interface Profile {
  name: string;
  target: number;
  examDate: string;
}

const KIND_LABEL: Record<string, string> = {
  "reading-drill": "Reading · savol turi", "reading-passage": "Reading · passage", "reading-mock": "Reading · mock",
  "listening-drill": "Listening · savol turi", "listening-section": "Listening · bo'lim", "listening-mock": "Listening · mock", writing: "Writing",
};

export function Dashboard() {
  const [profile, setProfile] = useStore<Profile>("profile", { name: "", target: 7, examDate: "" });
  const [attempts] = useAttempts();
  const [words] = useSavedWords();
  const now = useNow();

  const bandOf = (skill: string) => {
    const list = attempts.filter((a) => (skill === "writing" ? a.kind === "writing" : a.kind === `${skill}-mock`) && a.band);
    return list.length ? list[0].band! : null;
  };
  const bands = { reading: bandOf("reading"), listening: bandOf("listening"), writing: bandOf("writing"), speaking: null as number | null };
  const known = Object.values(bands).filter((b): b is number => b !== null);
  const avg = known.length ? Math.round((known.reduce((a, b) => a + b, 0) / known.length) * 2) / 2 : null;

  const daysLeft = profile.examDate && now ? Math.ceil((new Date(profile.examDate).getTime() - now) / 86400000) : null;
  const due = words.filter((w) => w.level < 5 && w.nextReview <= now).length;

  // Ketma-ket kunlar (streak)
  const days = new Set(attempts.map((a) => new Date(a.at).toDateString()));
  let streak = 0;
  for (let d = new Date(now); days.has(d.toDateString()); d.setDate(d.getDate() - 1)) streak++;

  // Eng zaif savol turi
  const stats: Record<string, { c: number; t: number; skill: string }> = {};
  for (const a of attempts)
    for (const [t, v] of Object.entries(a.byType ?? {})) {
      stats[t] ??= { c: 0, t: 0, skill: a.kind.split("-")[0] };
      stats[t].c += v.correct;
      stats[t].t += v.total;
    }
  const weak = Object.entries(stats)
    .filter(([, v]) => v.t >= 3)
    .map(([t, v]) => ({ t, pct: v.c / v.t, skill: v.skill }))
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 3);

  const todo = [
    !attempts.some((a) => a.kind === "reading-drill") && { href: "/reading#types", text: "Reading: birinchi savol turini mashq qiling", skill: "reading" },
    !attempts.some((a) => a.kind === "listening-drill") && { href: "/listening#types", text: "Listening: birinchi savol turini mashq qiling", skill: "listening" },
    !attempts.some((a) => a.kind === "writing") && { href: "/writing", text: "Writing: birinchi essengizni AI'ga tekshirtiring", skill: "writing" },
    due > 0 && { href: "/vocab", text: `Lug'at: ${due} ta so'zni takrorlang`, skill: "vocab" },
    weak[0] && weak[0].pct < 0.7 && { href: `/${weak[0].skill}#types`, text: `Zaif joy: ${QUESTION_TYPE_LABELS[weak[0].t]} (${Math.round(weak[0].pct * 100)}%)`, skill: weak[0].skill },
    attempts.some((a) => a.kind === "reading-passage") && !attempts.some((a) => a.kind === "reading-mock") && { href: "/reading#mocks", text: "Reading: to'liq mock testga tayyorsiz", skill: "reading" },
  ].filter(Boolean) as { href: string; text: string; skill: string }[];

  return (
    <Container>
      <div className="mb-8 grid gap-4 lg:grid-cols-[1fr_auto]">
        <div className="relative overflow-hidden rounded-2xl border-[1.5px] border-ink-900 bg-ink-900 p-7 text-white">
          {/* Palitra bloklari — bezak */}
          <div className="absolute -right-6 -top-6 hidden h-28 w-28 rotate-6 rounded-2xl bg-red-500 sm:block" />
          <div className="absolute right-20 top-10 hidden h-16 w-16 -rotate-6 rounded-xl bg-amber-500 sm:block" />
          <div className="absolute -bottom-8 right-8 hidden h-24 w-24 rotate-12 rounded-2xl bg-brand-500 sm:block" />
          <div className="relative max-w-xl">
            <div className="eyebrow text-amber-300">Xush kelibsiz{profile.name ? `, ${profile.name}` : ""}</div>
            <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">
              {avg !== null ? (
                <>
                  Hozirgi darajangiz: <span className="marker text-ink-900">Band {formatBand(avg)}</span>
                </>
              ) : (
                <>Darajangizni bilish uchun birinchi testni yeching</>
              )}
            </h1>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <label className="flex items-center gap-2 rounded-lg border-[1.5px] border-white/40 px-3 py-2">
                <Target className="h-4 w-4" /> Maqsad:
                <select value={profile.target} onChange={(e) => setProfile({ ...profile, target: Number(e.target.value) })} className="bg-transparent font-bold outline-none [&>option]:text-ink-900">
                  {[5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map((b) => (
                    <option key={b} value={b}>
                      {formatBand(b)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 rounded-lg border-[1.5px] border-white/40 px-3 py-2">
                <CalendarDays className="h-4 w-4" /> Imtihon:
                <input type="date" value={profile.examDate} onChange={(e) => setProfile({ ...profile, examDate: e.target.value })} className="bg-transparent font-semibold outline-none [color-scheme:dark]" />
              </label>
              {daysLeft !== null && daysLeft >= 0 && <div className="rounded-lg bg-amber-300 px-3 py-2 font-bold text-ink-900">{daysLeft} kun qoldi</div>}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
          <Stat icon={<Flame className="h-4 w-4 text-orange-500" />} label="Ketma-ket kun" value={String(streak)} />
          <Stat icon={<MessageSquareText className="h-4 w-4 text-brand-500" />} label="Bajarilgan mashq" value={String(attempts.length)} />
          <Stat icon={<Library className="h-4 w-4 text-brand-500" />} label="Saqlangan so'z" value={String(words.length)} />
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(SKILLS) as (keyof typeof SKILLS)[]).map((k) => {
          const s = SKILLS[k];
          const b = bands[k];
          const count = attempts.filter((a) => a.kind.startsWith(k)).length;
          return (
            <Link key={k} href={s.href} className="card group p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <div className={cn("grid h-11 w-11 place-items-center rounded-xl border-[1.5px] border-ink-900", s.bg, s.color)}>
                  <s.icon className="h-5 w-5" />
                </div>
                <div className="text-right">
                  <div className="font-display text-3xl font-extrabold">{b !== null ? formatBand(b) : "—"}</div>
                  <div className="text-[11px] text-ink-500">{k === "speaking" ? "yozuvlar bilan" : "oxirgi band"}</div>
                </div>
              </div>
              <div className="mt-3 font-bold">{s.label}</div>
              <div className="flex items-center justify-between text-xs text-ink-500">
                <span>{k === "speaking" ? "Shadowing va mock" : `${count} ta mashq bajarilgan`}</span>
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </div>
              {b !== null && (
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-100">
                  <div className="h-full bg-ink-900" style={{ width: `${Math.min((b / profile.target) * 100, 100)}%` }} />
                </div>
              )}
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="mb-1 text-lg font-bold">Bugun nima qilamiz?</h2>
          <p className="mb-4 text-sm text-ink-500">Natijalaringiz asosida tavsiyalar</p>
          <div className="space-y-2">
            {todo.slice(0, 5).map((t) => (
              <Link key={t.text} href={t.href} className="flex items-center gap-3 rounded-xl border-[1.5px] border-ink-200 p-3 text-sm transition hover:border-ink-900 hover:bg-ink-50">
                <span className="h-2.5 w-2.5 rounded-sm bg-red-500" />
                <span className="flex-1">{t.text}</span>
                <ArrowRight className="h-4 w-4 text-ink-400" />
              </Link>
            ))}
            {todo.length === 0 && <div className="text-sm text-ink-500">Zo&apos;r! Hozircha barcha tavsiyalar bajarilgan. Mock testni qayta yechib ko&apos;ring.</div>}
          </div>
          <Link href="/tutor" className="mt-4 flex items-center gap-3 rounded-xl border-[1.5px] border-ink-900 bg-amber-300 p-4 text-sm transition hover:shadow-md">
            <MessageSquareText className="h-5 w-5" />
            <div className="flex-1">
              <div className="font-bold text-ink-900">AI Ustozdan shaxsiy reja so&apos;rang</div>
              <div className="text-ink-800">Maqsad va imtihon sanangizga mos haftalik reja</div>
            </div>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="card p-6">
          <h2 className="mb-4 text-lg font-bold">So&apos;nggi faoliyat</h2>
          {attempts.length === 0 ? (
            <div className="py-8 text-center text-sm text-ink-500">Hali mashq bajarilmagan. Yuqoridagi bo&apos;limlardan birini tanlang.</div>
          ) : (
            <div className="divide-y divide-ink-100">
              {attempts.slice(0, 7).map((a) => (
                <div key={a.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{a.title}</div>
                    <div className="text-xs text-ink-500">
                      {KIND_LABEL[a.kind]} · {new Date(a.at).toLocaleDateString("uz-UZ")}
                    </div>
                  </div>
                  {a.band ? (
                    <span className="chip bg-brand-50 font-bold text-brand-700">Band {formatBand(a.band)}</span>
                  ) : (
                    <span className="chip bg-ink-100 text-ink-700">
                      {a.score}/{a.total}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="card flex items-center gap-3 px-4 py-3 lg:min-w-52">
      <div className="grid h-9 w-9 place-items-center rounded-lg bg-ink-100">{icon}</div>
      <div>
        <div className="font-display text-2xl font-extrabold leading-none">{value}</div>
        <div className="text-[11px] text-ink-500">{label}</div>
      </div>
    </div>
  );
}
