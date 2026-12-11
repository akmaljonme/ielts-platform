"use client";
import { useAttempts, useProfile, useSavedWords } from "@/lib/storage";
import { accuracyByType, doneToday, forExam, streak } from "@/lib/progress";
import { formatBand } from "@/lib/scoring";
import { QUESTION_TYPE_LABELS, SKILLS } from "./skills";
import { useNow } from "./useNow";
import { SimpleDash } from "./dash/Simple";
import type { PlanTask } from "./dash/blocks";
import { daysUntil } from "@/lib/utils";

// Savol turi qaysi ko'nikmaga tegishli (zaif joy havolasi uchun)
const LISTENING_TYPES = new Set(["form-completion", "note-completion", "table-completion", "map-labelling"]);

export function Dashboard() {
  const [profile] = useProfile();
  const [all] = useAttempts();
  const [words] = useSavedWords();
  const now = useNow();
  const attempts = forExam(all, "ielts");

  const lastBand = (skill: string) => attempts.find((a) => (skill === "writing" || skill === "speaking" ? a.kind === skill : a.kind === `${skill}-mock`) && a.band)?.band ?? null;
  const bands = { reading: lastBand("reading"), listening: lastBand("listening"), writing: lastBand("writing"), speaking: lastBand("speaking") };
  const known = Object.values(bands).filter((b): b is number => b !== null);
  const avg = known.length ? Math.round((known.reduce((a, b) => a + b, 0) / known.length) * 2) / 2 : null;
  const daysLeft = profile.examDate && now ? daysUntil(profile.examDate, now) : null;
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

  const BLOCK = { reading: "bg-brand-500 text-white", listening: "bg-amber-500 text-ink-900", writing: "bg-amber-500 text-ink-900", speaking: "bg-ink-900 text-white" } as const;
  const HINT = {
    reading: "Oxirgi Reading mock testingiz natijasi.",
    listening: "Oxirgi Listening mock testingiz natijasi.",
    writing: "AI oxirgi essengizga qo'ygan baho.",
    speaking: "AI oxirgi Speaking javoblaringizga qo'ygan taxminiy baho.",
  } as const;
  const EMPTY = {
    reading: "Hali mock yechilmagan. Bitta test yechsangiz, ball shu yerda chiqadi.",
    listening: "Hali mock yechilmagan. Bitta test yechsangiz, ball shu yerda chiqadi.",
    writing: "Hali esse yozilmagan. Yozsangiz, AI baholaydi.",
    speaking: "Hali baholanmagan. Speaking mock yechib, oxirida AI baholasin deb bosing.",
  } as const;
  const gap = avg === null ? null : Math.max(profile.target - avg, 0);

  return (
    <SimpleDash
      exam="ielts"
      name={profile.name.trim()}
      score={avg === null ? null : formatBand(avg)}
      scoreHelp={
        avg === null
          ? "Hali ball yo'q. Bitta test yechsangiz, darajangiz shu yerda chiqadi. IELTS'da ball (band) 1 dan 9 gacha."
          : "Oxirgi natijalaringizning o'rtachasi. IELTS'da ball (band) 1 dan 9 gacha, 9 — eng yuqorisi."
      }
      target={formatBand(profile.target)}
      gap={gap === null ? null : gap > 0 ? `Yana ${formatBand(gap)} band kerak` : "Maqsadga yetdingiz"}
      progress={avg === null ? 0 : Math.min(avg / profile.target, 1)}
      daysLeft={daysLeft}
      items={(Object.keys(SKILLS) as (keyof typeof SKILLS)[]).map((k) => ({
        href: SKILLS[k].href,
        label: SKILLS[k].label,
        value: bands[k] !== null ? formatBand(bands[k]!) : null,
        hint: bands[k] !== null ? HINT[k] : EMPTY[k],
        block: BLOCK[k],
        image: `/brand/sections/${k}.webp`,
      }))}
      itemsHelp="IELTS to'rt bo'limdan iborat. Raqam — o'sha bo'limdagi oxirgi natijangiz. Blokni bossangiz, mashqlarga o'tasiz."
      tasks={
        avg === null
          ? [{ id: "first", title: "Birinchi testni yeching", sub: "Mock test — hozirgi darajangizni ko'rsatadi", href: "/mocks" }, ...tasks.slice(0, 2)]
          : tasks
      }
      now={now}
      streakDays={now ? streak(all, now) : 0}
      coach={
        attempts.length && now
          ? {
              exam: "ielts", target: formatBand(profile.target), current: avg === null ? "" : formatBand(avg), daysLeft,
              byType: accuracyByType(attempts).slice(0, 20).map((w) => ({ type: QUESTION_TYPE_LABELS[w.type] ?? w.type, correct: w.correct, total: w.total })),
              recent: attempts.slice(0, 10).map((a) => ({ title: a.title.slice(0, 160), result: a.band ? `Band ${formatBand(a.band)}` : `${a.score ?? 0}/${a.total ?? 0}`, daysAgo: Math.max(0, Math.floor((now - a.at) / 86400000)) })),
            }
          : null
      }
    />
  );
}
