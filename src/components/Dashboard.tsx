"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useAttempts, useProfile, useSavedWords } from "@/lib/storage";
import { accuracyByType, achievements, doneToday, forExam } from "@/lib/progress";
import { formatBand } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import { Container } from "./AppShell";
import { QUESTION_TYPE_LABELS, SKILLS } from "./skills";
import { useNow } from "./useNow";
import { Sparkline } from "./ui/Charts";
import { Achievements, ActivityCard, DailyPlan, HeroScore, RecentList, WeakSpots, type PlanTask } from "./dash/blocks";

const KIND_LABEL: Record<string, string> = {
  "reading-drill": "Reading · savol turi", "reading-passage": "Reading · passage", "reading-mock": "Reading · mock",
  "listening-drill": "Listening · savol turi", "listening-section": "Listening · bo'lim", "listening-mock": "Listening · mock", writing: "Writing",
};
const SKILL_COLOR = { reading: "#41abf9", listening: "#ff7d66", writing: "#f5c822", speaking: "#f5f7f7" } as const;
// Savol turi qaysi ko'nikmaga tegishli (zaif joy havolasi uchun)
const LISTENING_TYPES = new Set(["form-completion", "note-completion", "table-completion", "map-labelling"]);

export function Dashboard() {
  const [profile, setProfile] = useProfile();
  const [all] = useAttempts();
  const [words] = useSavedWords();
  const now = useNow();
  const attempts = forExam(all, "ielts");

  const lastBand = (skill: string) => attempts.find((a) => (skill === "writing" ? a.kind === "writing" : a.kind === `${skill}-mock`) && a.band)?.band ?? null;
  const bands = { reading: lastBand("reading"), listening: lastBand("listening"), writing: lastBand("writing"), speaking: null as number | null };
  const known = Object.values(bands).filter((b): b is number => b !== null);
  const avg = known.length ? Math.round((known.reduce((a, b) => a + b, 0) / known.length) * 2) / 2 : null;
  const daysLeft = profile.examDate && now ? Math.ceil((new Date(profile.examDate).getTime() - now) / 86400000) : null;
  const due = now ? words.filter((w) => w.level < 5 && w.nextReview <= now).length : 0;
  const weak = accuracyByType(attempts).filter((w) => w.total >= 3);

  // ----- Bugungi reja -----
  const even = now ? new Date(now).getDate() % 2 === 0 : true;
  const mainSkill = even ? "reading" : "listening";
  const weakMain = weak.find((w) => LISTENING_TYPES.has(w.type) === (mainSkill === "listening") && w.pct < 0.7);
  const tasks: PlanTask[] = [
    {
      id: mainSkill,
      title: weakMain ? `${QUESTION_TYPE_LABELS[weakMain.type]} mashqi` : `${mainSkill === "reading" ? "Reading" : "Listening"}: bitta mashq yeching`,
      sub: weakMain ? `Aniqligingiz ${Math.round(weakMain.pct * 100)}% — shu turni mustahkamlang` : "Savol turi, passage yoki bo'lim — 15 daqiqa",
      href: `/${mainSkill}`,
      auto: doneToday(attempts, now, (a) => a.kind.startsWith(mainSkill)),
    },
    {
      id: "vocab",
      title: due > 0 ? `${due} ta so'zni takrorlang` : "Yangi lug'at mavzusini o'rganing",
      sub: due > 0 ? "Oraliqli takrorlash — 5 daqiqa" : "14 ta so'z, maqola va savollar",
      href: "/vocab",
    },
    even
      ? { id: "writing", title: "Bitta esse yozing", sub: "AI 4 mezon bo'yicha baholaydi", href: "/writing", auto: doneToday(attempts, now, (a) => a.kind === "writing") }
      : { id: "speaking", title: "Shadowing: bitta klip", sub: "Tinglang, takrorlang, solishtiring", href: "/speaking" },
  ];

  return (
    <Container>
      <div className="stagger grid gap-4 *:min-w-0 lg:grid-cols-12">
        <HeroScore
          eyebrow={`IELTS Academic${profile.name ? ` · ${profile.name}` : ""}`}
          headline={avg === null ? <>Birinchi test darajangizni ko&apos;rsatadi</> : avg >= profile.target ? <>Maqsadga yetdingiz. Yuqoriroq qo&apos;yamizmi?</> : <>Maqsadgacha {formatBand(profile.target - avg)} band qoldi</>}
          score={avg}
          scoreLabel="hozirgi band"
          format={formatBand}
          min={0}
          max={9}
          target={profile.target}
          targets={[5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9]}
          onTarget={(target) => setProfile({ ...profile, target })}
          examDate={profile.examDate}
          onDate={(examDate) => setProfile({ ...profile, examDate })}
          daysLeft={daysLeft}
          cta={avg !== null ? { href: "/progress", label: "O'sish grafigi" } : { href: "/reading/mock/rm-1", label: "Reading mock'ni boshlash" }}
          color="#f2bb05"
        />
        <ActivityCard attempts={attempts} now={now} />

        {(Object.keys(SKILLS) as (keyof typeof SKILLS)[]).map((k) => {
          const s = SKILLS[k];
          const mine = attempts.filter((a) => a.kind.startsWith(k) && (a.total || a.band));
          const series = [...mine].reverse().map((a) => (a.band ? a.band / 9 : (a.score ?? 0) / (a.total ?? 1)));
          return (
            <Link key={k} href={s.href} className="card group flex flex-col p-5 transition duration-300 hover:-translate-y-1 lg:col-span-3">
              <div className="flex items-center justify-between">
                <span className={cn("grid h-10 w-10 place-items-center rounded-2xl", s.bg, s.color)}>
                  <s.icon className="h-[18px] w-[18px]" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-ink-500 transition group-hover:rotate-45 group-hover:text-ink-900" />
              </div>
              <div className="mt-5 flex items-end justify-between gap-3">
                <div>
                  <div className="text-lg font-semibold">{s.label}</div>
                  <div className="text-xs text-ink-500">{k === "speaking" ? "Shadowing va mock" : `${mine.length} ta mashq`}</div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-semibold tracking-tighter tabular-nums">{bands[k] !== null ? formatBand(bands[k]!) : "—"}</div>
                </div>
              </div>
              <Sparkline values={series} color={SKILL_COLOR[k]} className="mt-4" />
            </Link>
          );
        })}

        <DailyPlan exam="ielts" tasks={tasks} now={now} className="lg:col-span-5" />
        <WeakSpots
          rows={weak}
          labels={QUESTION_TYPE_LABELS}
          href={(t) => `/${LISTENING_TYPES.has(t) ? "listening" : "reading"}#types`}
          className="lg:col-span-4"
        />
        <Achievements items={achievements(all, words, now)} limit={3} className="lg:col-span-3" />
        <RecentList attempts={attempts} labelOf={(a) => KIND_LABEL[a.kind] ?? a.kind} valueOf={(a) => (a.band ? `Band ${formatBand(a.band)}` : `${a.score}/${a.total}`)} className="lg:col-span-12" />
      </div>
    </Container>
  );
}
